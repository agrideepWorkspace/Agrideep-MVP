import crypto from 'node:crypto'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import zlib from 'node:zlib'
import express from 'express'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = 3000
const HOST = '0.0.0.0'
const EARTH_RADIUS_M = 6371008.8

// In-memory store (replaces PostgreSQL + RabbitMQ + Python worker for AI Studio runtime)
const parcels = new Map()
const jobsById = new Map()
const jobsByParcel = new Map()
const observationsByParcel = new Map()
const inquiries = []

// ── Geometry helpers ─────────────────────────────────────────
function measurePolygon(ring) {
  let area = 0
  let perimeter = 0

  for (let i = 0; i < ring.length - 1; i += 1) {
    const [lon1, lat1] = ring[i]
    const [lon2, lat2] = ring[i + 1]
    const rLat1 = (lat1 * Math.PI) / 180
    const rLat2 = (lat2 * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const dLat = ((lat2 - lat1) * Math.PI) / 180

    area += dLon * (2 + Math.sin(rLat1) + Math.sin(rLat2))
    const haversine =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) ** 2
    perimeter += 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(haversine))
  }

  return {
    areaHa: +(Math.abs((area * EARTH_RADIUS_M ** 2) / 2) / 10000).toFixed(2),
    perimeterM: Math.round(perimeter),
  }
}

function getRingBounds(ring) {
  let minLon = ring[0][0]
  let maxLon = minLon
  let minLat = ring[0][1]
  let maxLat = minLat
  for (const [lon, lat] of ring) {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return { minLon, maxLon, minLat, maxLat }
}

function pointInRing(lon, lat, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0]
    const yi = ring[i][1]
    const xj = ring[j][0]
    const yj = ring[j][1]
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi
    if (intersect) inside = !inside
  }
  return inside
}

// ── Pure Node PNG + PDF generators ───────────────────────────
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let crc = 0xffffffff
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32BE(data.length, 0)
  const crcInput = Buffer.concat([typeBuf, data])
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(crcInput), 0)
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

function encodeRgbaPng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1)
    raw[rowStart] = 0 // filter type 0
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride)
  }

  const compressed = zlib.deflateSync(raw)
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

function lerpColor(stops, t) {
  const clamped = Math.max(0, Math.min(1, t))
  const scaled = clamped * (stops.length - 1)
  const idx = Math.min(stops.length - 2, Math.floor(scaled))
  const frac = scaled - idx
  const a = stops[idx]
  const b = stops[idx + 1]
  return [
    Math.round(a[0] + (b[0] - a[0]) * frac),
    Math.round(a[1] + (b[1] - a[1]) * frac),
    Math.round(a[2] + (b[2] - a[2]) * frac),
  ]
}

const NDVI_STOPS = [
  [180, 83, 9],
  [217, 179, 82],
  [132, 204, 22],
  [45, 106, 79],
  [20, 83, 45],
]

const NDMI_STOPS = [
  [146, 64, 14],
  [217, 194, 132],
  [147, 197, 253],
  [37, 99, 235],
  [30, 58, 138],
]

function renderIndexOverlayPng(parcel, observation, indexName) {
  const width = 128
  const height = 128
  const rgba = Buffer.alloc(width * height * 4)
  const ring = parcel.geometry.coordinates[0]
  const { minLon, maxLon, minLat, maxLat } = getRingBounds(ring)
  const lonSpan = maxLon - minLon || 1e-6
  const latSpan = maxLat - minLat || 1e-6

  const baseMean = indexName === 'ndmi'
    ? (observation?.ndmi?.mean ?? 0.16)
    : (observation?.ndvi?.mean ?? 0.48)
  const lo = indexName === 'ndmi' ? -0.05 : 0.15
  const hi = indexName === 'ndmi' ? 0.42 : 0.78
  const stops = indexName === 'ndmi' ? NDMI_STOPS : NDVI_STOPS
  const seed = hashToFloat(`${parcel.id}:${observation?.id || 'map'}:${indexName}`) * Math.PI * 2

  for (let y = 0; y < height; y += 1) {
    // North (maxLat) at y=0, South (minLat) at y=height-1
    const lat = maxLat - ((y + 0.5) / height) * latSpan
    for (let x = 0; x < width; x += 1) {
      const lon = minLon + ((x + 0.5) / width) * lonSpan
      const offset = (y * width + x) * 4
      if (!pointInRing(lon, lat, ring)) {
        rgba[offset + 3] = 0
        continue
      }

      const nx = x / width
      const ny = y / height
      const spatialWave =
        0.09 * Math.sin(nx * 7.2 + seed) * Math.cos(ny * 6.4 - seed * 0.5) +
        0.04 * Math.sin((nx + ny) * 14.0 + seed * 1.7)
      const val = baseMean + spatialWave
      const t = (val - lo) / (hi - lo || 1)
      const [r, g, b] = lerpColor(stops, t)
      rgba[offset] = r
      rgba[offset + 1] = g
      rgba[offset + 2] = b
      rgba[offset + 3] = 225
    }
  }

  return encodeRgbaPng(width, height, rgba)
}

function buildSimplePdf(job) {
  const summary = job.result?.summary || {}
  const lines = [
    'AgriDeep Satellite Monitoring Report',
    `Parcel: ${job.parcelName}`,
    `Analysis Job: ${job.id}`,
    `Period: ${job.startDate} to ${job.endDate}`,
    `Max Cloud Cover Threshold: ${job.maxCloudPct}%`,
    `Valid Observations: ${summary.n_valid ?? 0} / ${summary.n_observations ?? 0}`,
    `Mean NDVI: ${summary.ndvi_mean != null ? summary.ndvi_mean.toFixed(2) : 'N/A'}`,
    `Mean NDMI: ${summary.ndmi_mean != null ? summary.ndmi_mean.toFixed(2) : 'N/A'}`,
    `Mean Cloud Cover: ${summary.mean_cloud_pct != null ? `${summary.mean_cloud_pct.toFixed(1)}%` : 'N/A'}`,
    'Source: COPERNICUS/S2_SR_HARMONIZED (20m scale)',
    '',
    'Recent Observations:',
    ...(job.result?.observations || []).slice(0, 14).map((obs) => (
      `${obs.date} | ${obs.valid ? 'Valid' : `Masked (${obs.invalid_reason || 'cloud'})`} | NDVI: ${obs.ndvi != null ? obs.ndvi.toFixed(2) : '-'} | NDMI: ${obs.ndmi != null ? obs.ndmi.toFixed(2) : '-'}`
    )),
  ]

  const escaped = (str) => str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  const contentOps = [
    'BT',
    '/F1 14 Tf',
    '50 760 Td',
    `(${escaped(lines[0])}) Tj`,
    '/F1 10 Tf',
    '0 -22 Td',
    ...lines.slice(1).flatMap((line) => [`(${escaped(line)}) Tj`, '0 -15 Td']),
    'ET',
  ].join('\n')

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(contentOps, 'utf8')} >>\nstream\n${contentOps}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += obj
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8')
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`
  return Buffer.from(pdf, 'utf8')
}

function hashToFloat(input) {
  const digest = crypto.createHash('sha256').update(input).digest()
  return digest.readUInt32BE(0) / 0xffffffff
}

// ── Synthetic Sentinel-2 observation generator ───────────────
function generateObservations(parcel, startDate, endDate, maxCloudPct) {
  const startMs = Date.parse(`${startDate}T00:00:00Z`)
  const endMs = Date.parse(`${endDate}T00:00:00Z`)
  const totalDays = Math.max(5, Math.round((endMs - startMs) / 86400000))
  const stepDays = Math.max(10, Math.min(18, Math.floor(totalDays / 8) || 12))
  const ring = parcel.geometry.coordinates[0]
  const { minLon, maxLon, minLat, maxLat } = getRingBounds(ring)
  const overlayCoordinates = [
    [minLon, maxLat],
    [maxLon, maxLat],
    [maxLon, minLat],
    [minLon, minLat],
  ]

  const observations = []
  const parcelSeed = hashToFloat(parcel.id)

  for (let d = 0, idx = 0; d <= totalDays && idx < 14; d += stepDays, idx += 1) {
    const dt = new Date(startMs + d * 86400000)
    const dateStr = dt.toISOString().slice(0, 10)
    const dayOfYear = Math.floor(
      (dt - new Date(Date.UTC(dt.getUTCFullYear(), 0, 0))) / 86400000,
    )
    const seasonal = Math.sin(((dayOfYear - 30) / 365) * Math.PI * 2)
    const jitter = (hashToFloat(`${parcel.id}:${dateStr}`) - 0.5) * 0.08
    const cloudVal = +(hashToFloat(`cloud:${parcel.id}:${dateStr}`) * 42).toFixed(1)
    const isCloudy = cloudVal > maxCloudPct

    const ndviMean = isCloudy
      ? null
      : +Math.max(0.22, Math.min(0.76, 0.48 + 0.14 * seasonal + (parcelSeed - 0.5) * 0.1 + jitter)).toFixed(3)
    const ndmiMean = isCloudy
      ? null
      : +Math.max(-0.08, Math.min(0.38, 0.16 + 0.1 * seasonal + jitter * 0.7)).toFixed(3)

    const validPixelPct = isCloudy
      ? +(Math.max(5, 45 - (cloudVal - maxCloudPct))).toFixed(1)
      : +(92 + hashToFloat(`px:${dateStr}`) * 8).toFixed(1)
    const validPixelCount = Math.max(120, Math.round((parcel.areaHa * 25) * (validPixelPct / 100)))

    const obsId = crypto.randomUUID()
    const spacecraft = idx % 2 === 0 ? 'Sentinel-2A' : 'Sentinel-2B'

    observations.push({
      id: obsId,
      date: dateStr,
      ndvi: ndviMean,
      ndmi: ndmiMean,
      cloud_pct: cloudVal,
      valid_pixel_pct: validPixelPct,
      valid: !isCloudy,
      invalid_reason: isCloudy ? 'too cloudy' : null,
      spacecraft,
      image_id: `COPERNICUS/S2_SR_HARMONIZED/${dateStr.replace(/-/g, '')}T105031`,
      statistics: isCloudy
        ? null
        : {
            ndvi: {
              mean: ndviMean,
              median: +(ndviMean - 0.01).toFixed(3),
              min: +(Math.max(0.05, ndviMean - 0.21)).toFixed(3),
              max: +(Math.min(0.92, ndviMean + 0.19)).toFixed(3),
              std_dev: 0.07,
            },
            ndmi: {
              mean: ndmiMean,
              median: +(ndmiMean - 0.01).toFixed(3),
              min: +(Math.max(-0.3, ndmiMean - 0.16)).toFixed(3),
              max: +(Math.min(0.6, ndmiMean + 0.15)).toFixed(3),
              std_dev: 0.05,
            },
            valid_pixel_count: validPixelCount,
          },
      overlayCoordinates,
    })
  }

  return observations
}

function buildJobResult(parcel, observations, startDate, endDate, maxCloudPct) {
  const validObs = observations.filter((o) => o.valid)
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null)
  const ndviVals = validObs.map((o) => o.ndvi)
  const ndmiVals = validObs.map((o) => o.ndmi)

  return {
    status: 'ok',
    schema_version: '1.0',
    metadata: {
      source: 'COPERNICUS/S2_SR_HARMONIZED',
      start_date: startDate,
      end_date: endDate,
      max_cloud_pct: maxCloudPct,
      processing_scale_m: 20,
    },
    observations: observations.map((o) => ({
      date: o.date,
      ndvi: o.ndvi,
      ndmi: o.ndmi,
      cloud_pct: o.cloud_pct,
      valid_pixel_pct: o.valid_pixel_pct,
      valid: o.valid,
      invalid_reason: o.invalid_reason,
      spacecraft: o.spacecraft,
      image_id: o.image_id,
      statistics: o.statistics,
    })),
    summary: {
      n_observations: observations.length,
      n_valid: validObs.length,
      n_invalid: observations.length - validObs.length,
      valid_pct: observations.length
        ? +((validObs.length / observations.length) * 100).toFixed(1)
        : 0,
      area_ha: parcel.areaHa,
      mean_cloud_pct: +(avg(observations.map((o) => o.cloud_pct)) ?? 0).toFixed(1),
      ndvi_mean: avg(ndviVals) != null ? +avg(ndviVals).toFixed(3) : null,
      ndmi_mean: avg(ndmiVals) != null ? +avg(ndmiVals).toFixed(3) : null,
    },
    warnings:
      validObs.length === 0
        ? ['No cloud-free Sentinel-2 acquisitions matched the selected cloud threshold.']
        : [],
    artifacts: {
      observations_csv: 'observations.csv',
      ndvi_map_png: 'ndvi-map.png',
      report_pdf: 'monitoring-report.pdf',
    },
  }
}

function toObservationResponses(parcelId, obsList) {
  return obsList.map((obs) => ({
    id: obs.id,
    acquisitionDate: obs.date,
    acquiredAt: `${obs.date}T10:30:00Z`,
    imageId: obs.image_id,
    valid: obs.valid,
    invalidReason: obs.invalid_reason,
    validPixelCount: obs.statistics?.valid_pixel_count ?? null,
    validPixelPct: obs.valid_pixel_pct,
    cloudPct: obs.cloud_pct,
    ndvi: obs.statistics?.ndvi ?? null,
    ndmi: obs.statistics?.ndmi ?? null,
    ndviLo: 0.15,
    ndviHi: 0.78,
    ndmiLo: -0.05,
    ndmiHi: 0.42,
    overlayCoordinates: obs.overlayCoordinates,
    ndviOverlayUrl: `/parcels/${parcelId}/observations/${obs.id}/overlay/ndvi.png`,
    ndmiOverlayUrl: `/parcels/${parcelId}/observations/${obs.id}/overlay/ndmi.png`,
  }))
}

// ── Seed initial sample parcel & completed analysis ──────────
function seedSampleData() {
  const sampleId = '3fa85f64-5717-4562-b3fc-2c963f66afa6'
  const ring = [
    [-3.7875, 37.7765],
    [-3.7824, 37.7768],
    [-3.7819, 37.7734],
    [-3.7871, 37.7731],
    [-3.7875, 37.7765],
  ]
  const measurements = measurePolygon(ring)
  const parcel = {
    id: sampleId,
    name: 'Finca Los Olivares',
    geometry: { type: 'Polygon', coordinates: [ring] },
    areaHa: measurements.areaHa,
    perimeterM: measurements.perimeterM,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  }
  parcels.set(sampleId, parcel)

  const end = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - 5)
  const startDate = start.toISOString().slice(0, 10)
  const endDate = end.toISOString().slice(0, 10)
  const obsList = generateObservations(parcel, startDate, endDate, 20)
  observationsByParcel.set(sampleId, obsList)

  const jobId = '7c9e6679-7425-40de-944b-e07fc1f90ae7'
  const job = {
    id: jobId,
    parcelId: sampleId,
    parcelName: parcel.name,
    startDate,
    endDate,
    maxCloudPct: 20,
    status: 'COMPLETED',
    errorCode: null,
    errorMessage: null,
    result: buildJobResult(parcel, obsList, startDate, endDate, 20),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  }
  jobsById.set(jobId, job)
  jobsByParcel.set(sampleId, [job])
}

seedSampleData()

// ── Express app & API routes ─────────────────────────────────
const app = express()
app.use(express.json({ limit: '2mb' }))

const api = express.Router()

api.get('/users/me', (_req, res) => {
  res.json({
    id: '11111111-1111-1111-1111-111111111111',
    subject: 'local-grower',
    username: 'grower',
    email: 'grower@agrideep.local',
    displayName: 'Local Workspace',
  })
})

api.get('/parcels', (_req, res) => {
  const list = Array.from(parcels.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
  res.json(list)
})

api.post('/parcels', (req, res) => {
  const { name, geometry } = req.body || {}
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: { message: 'Parcel name is required.' } })
  }
  const ring = geometry?.type === 'Polygon' ? geometry.coordinates?.[0] : null
  if (!Array.isArray(ring) || ring.length < 4) {
    return res.status(400).json({ error: { message: 'Geometry must be a valid GeoJSON Polygon.' } })
  }

  const { areaHa, perimeterM } = measurePolygon(ring)
  const parcel = {
    id: crypto.randomUUID(),
    name: name.trim().slice(0, 120),
    geometry,
    areaHa,
    perimeterM,
    createdAt: new Date().toISOString(),
  }
  parcels.set(parcel.id, parcel)
  jobsByParcel.set(parcel.id, [])
  observationsByParcel.set(parcel.id, [])
  return res.status(201).json(parcel)
})

api.get('/parcels/:id', (req, res) => {
  const parcel = parcels.get(req.params.id)
  if (!parcel) {
    return res.status(404).json({ error: { message: 'Parcel not found.' } })
  }
  return res.json(parcel)
})

api.delete('/parcels/:id', (req, res) => {
  if (!parcels.has(req.params.id)) {
    return res.status(404).json({ error: { message: 'Parcel not found.' } })
  }
  parcels.delete(req.params.id)
  const jobs = jobsByParcel.get(req.params.id) || []
  for (const job of jobs) jobsById.delete(job.id)
  jobsByParcel.delete(req.params.id)
  observationsByParcel.delete(req.params.id)
  return res.status(204).end()
})

api.get('/parcels/:parcelId/analyses', (req, res) => {
  if (!parcels.has(req.params.parcelId)) {
    return res.status(404).json({ error: { message: 'Parcel not found.' } })
  }
  const list = (jobsByParcel.get(req.params.parcelId) || []).slice().sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
  return res.json(list)
})

api.post('/parcels/:parcelId/analyses', (req, res) => {
  const parcel = parcels.get(req.params.parcelId)
  if (!parcel) {
    return res.status(404).json({ error: { message: 'Parcel not found.' } })
  }

  const { startDate, endDate, maxCloudPct = 20 } = req.body || {}
  if (!startDate || !endDate || startDate > endDate) {
    return res.status(400).json({ error: { message: 'Select a valid start and end date.' } })
  }
  const cloud = Number(maxCloudPct)
  if (!Number.isFinite(cloud) || cloud < 0 || cloud > 100) {
    return res.status(400).json({ error: { message: 'Maximum cloud cover must be between 0 and 100.' } })
  }

  const now = new Date().toISOString()
  const job = {
    id: crypto.randomUUID(),
    parcelId: parcel.id,
    parcelName: parcel.name,
    startDate,
    endDate,
    maxCloudPct: cloud,
    status: 'PENDING',
    errorCode: null,
    errorMessage: null,
    result: null,
    createdAt: now,
    updatedAt: now,
  }
  jobsById.set(job.id, job)
  const parcelJobs = jobsByParcel.get(parcel.id) || []
  parcelJobs.unshift(job)
  jobsByParcel.set(parcel.id, parcelJobs)

  // Simulate async worker progression (PENDING -> RUNNING -> COMPLETED)
  setTimeout(() => {
    if (job.status === 'PENDING') {
      job.status = 'RUNNING'
      job.updatedAt = new Date().toISOString()
    }
  }, 400)

  setTimeout(() => {
    const obsList = generateObservations(parcel, startDate, endDate, cloud)
    observationsByParcel.set(parcel.id, obsList)
    job.result = buildJobResult(parcel, obsList, startDate, endDate, cloud)
    job.status = 'COMPLETED'
    job.updatedAt = new Date().toISOString()
  }, 1500)

  return res.status(202).json(job)
})

api.get('/analyses/:id', (req, res) => {
  const job = jobsById.get(req.params.id)
  if (!job) {
    return res.status(404).json({ error: { message: 'Analysis job not found.' } })
  }
  return res.json(job)
})

api.get('/analyses/:id/artifacts/:name', (req, res) => {
  const job = jobsById.get(req.params.id)
  if (!job || job.status !== 'COMPLETED') {
    return res.status(404).json({ error: { message: 'Analysis artifact not found.' } })
  }

  const { name } = req.params
  if (name === 'observations.csv') {
    const header = 'date,spacecraft,valid,invalid_reason,cloud_pct,valid_pixel_pct,ndvi,ndmi'
    const rows = (job.result?.observations || []).map((o) =>
      [
        o.date,
        o.spacecraft || 'Sentinel-2',
        o.valid,
        o.invalid_reason || '',
        o.cloud_pct ?? '',
        o.valid_pixel_pct ?? '',
        o.ndvi ?? '',
        o.ndmi ?? '',
      ].join(','),
    )
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'inline; filename="observations.csv"')
    return res.send([header, ...rows].join('\n'))
  }

  if (name === 'ndvi-map.png') {
    const parcel = parcels.get(job.parcelId)
    const obsList = observationsByParcel.get(job.parcelId) || []
    const latestValid = [...obsList].reverse().find((o) => o.valid) || obsList[0]
    const png = renderIndexOverlayPng(parcel, latestValid, 'ndvi')
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Content-Disposition', 'inline; filename="ndvi-map.png"')
    return res.send(png)
  }

  if (name === 'monitoring-report.pdf') {
    const pdf = buildSimplePdf(job)
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', 'inline; filename="monitoring-report.pdf"')
    return res.send(pdf)
  }

  return res.status(404).json({ error: { message: 'Artifact not found.' } })
})

api.get('/parcels/:parcelId/observations', (req, res) => {
  const parcel = parcels.get(req.params.parcelId)
  if (!parcel) {
    return res.status(404).json({ error: { message: 'Parcel not found.' } })
  }
  const validOnly = req.query.validOnly !== 'false'
  const raw = observationsByParcel.get(parcel.id) || []
  const filtered = validOnly ? raw.filter((o) => o.valid) : raw
  return res.json(toObservationResponses(parcel.id, filtered))
})

api.get('/parcels/:parcelId/observations/:observationId/overlay/:filename', (req, res) => {
  const parcel = parcels.get(req.params.parcelId)
  if (!parcel) {
    return res.status(404).json({ error: { message: 'Parcel not found.' } })
  }
  const obsList = observationsByParcel.get(parcel.id) || []
  const obs = obsList.find((item) => item.id === req.params.observationId)
  if (!obs) {
    return res.status(404).json({ error: { message: 'Observation not found.' } })
  }
  const indexName = req.params.filename.replace(/\.png$/i, '')
  if (indexName !== 'ndvi' && indexName !== 'ndmi') {
    return res.status(404).json({ error: { message: 'Unsupported index overlay.' } })
  }
  const png = renderIndexOverlayPng(parcel, obs, indexName)
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'image/png')
  return res.send(png)
})

api.post('/inquiries', (req, res) => {
  const { name, email, role = '', region = '', areaHa = '', locale = 'en' } = req.body || {}
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: { message: 'Name is required.' } })
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: { message: 'A valid email address is required.' } })
  }

  let parsedArea = null
  if (areaHa !== '' && areaHa !== null && areaHa !== undefined) {
    const num = Number(areaHa)
    if (!Number.isFinite(num) || num <= 0) {
      return res.status(400).json({ error: { message: 'Orchard area must be a positive number.' } })
    }
    parsedArea = +num.toFixed(2)
  }

  const record = {
    id: crypto.randomUUID(),
    name: name.trim().slice(0, 120),
    email: email.trim().slice(0, 160),
    role: typeof role === 'string' ? role.trim().slice(0, 80) : '',
    region: typeof region === 'string' ? region.trim().slice(0, 80) : '',
    areaHa: parsedArea,
    locale: typeof locale === 'string' ? locale.trim().slice(0, 8) : 'en',
    status: 'received',
    createdAt: new Date().toISOString(),
  }
  inquiries.push(record)

  return res.status(201).json({
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
  })
})

app.use('/api', api)

// ── Frontend serving (Vite middleware in dev, dist in prod) ──
if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(__dirname, 'frontend', 'dist')
  app.use(express.static(distDir))
  app.use((_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
} else {
  const frontendRequire = createRequire(path.resolve(__dirname, 'frontend', 'package.json'))
  const viteEntryUrl = pathToFileURL(frontendRequire.resolve('vite')).href
  const vitePromise = import(viteEntryUrl).then(({ createServer: createViteServer }) =>
    createViteServer({
      root: path.resolve(__dirname, 'frontend'),
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    }),
  )
  app.use(async (req, res, next) => {
    try {
      const vite = await vitePromise
      vite.middlewares(req, res, next)
    } catch (error) {
      next(error)
    }
  })
}

app.listen(PORT, HOST, () => {
  console.log(`AgriDeep server listening on http://${HOST}:${PORT}`)
})

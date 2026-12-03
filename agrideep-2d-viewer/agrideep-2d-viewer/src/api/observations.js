import { API_BASE_URL, requestJson } from '../api'

// ADAPT HERE: this file is the ONLY place that knows the field names of
// GET /parcels/{parcelId}/observations. It accepts camelCase or snake_case and
// falls back to GET /parcels/{id}/observations/{obsId}/overlay/{ndvi|ndmi}.png
// when the API does not return an explicit overlay URL.

function pick(source, keys) {
  if (!source || typeof source !== 'object') return undefined
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key]
  }
  return undefined
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function toUrl(value) {
  if (typeof value !== 'string') return null
  if (value.startsWith('http')) return value
  if (value.startsWith('/')) return `${API_BASE_URL}${value}`
  return null
}

// MapLibre image source needs 4 [lon, lat] corners: top-left, top-right, bottom-right, bottom-left.
function toCorners(value) {
  if (!Array.isArray(value) || value.length !== 4) return null
  const corners = value.map((pair) =>
    Array.isArray(pair) ? [toNumber(pair[0]), toNumber(pair[1])] : null)
  return corners.every((pair) => pair && pair[0] !== null && pair[1] !== null) ? corners : null
}

function readIndex(raw, name, fallbackUrl, sharedCorners) {
  const stats = pick(raw, [name])
  const statsBlock = stats && typeof stats === 'object' ? stats : {}
  const overlay = pick(raw?.overlays, [name])
  const overlayBlock = overlay && typeof overlay === 'object' ? overlay : {}

  return {
    mean: toNumber(pick(statsBlock, ['mean']) ?? pick(raw, [`${name}Mean`, `${name}_mean`])),
    overlayUrl: toUrl(pick(overlayBlock, ['url']) ?? pick(raw, [`${name}OverlayUrl`, `${name}_overlay_url`]))
      ?? fallbackUrl,
    corners: toCorners(
      pick(overlayBlock, ['coordinates'])
        ?? pick(raw, [`${name}OverlayCoordinates`, `${name}_overlay_coordinates`]),
    ) ?? sharedCorners,
    lo: toNumber(pick(overlayBlock, ['lo']) ?? pick(raw, [`${name}Lo`, `${name}_lo`])),
    hi: toNumber(pick(overlayBlock, ['hi']) ?? pick(raw, [`${name}Hi`, `${name}_hi`])),
  }
}

export function normalizeObservation(raw, parcelId) {
  const id = pick(raw, ['id', 'observationId', 'observation_id'])
  const date = pick(raw, ['date', 'acquisitionDate', 'acquisition_date'])
  const sharedCorners = toCorners(pick(raw, ['overlayCoordinates', 'overlay_coordinates', 'coordinates']))
  const route = (name) => `${API_BASE_URL}/parcels/${encodeURIComponent(parcelId)}`
    + `/observations/${encodeURIComponent(id)}/overlay/${name}.png`

  return {
    id,
    date: typeof date === 'string' ? date.slice(0, 10) : null,
    valid: pick(raw, ['valid']) !== false,
    validPixelPct: toNumber(pick(raw, ['validPixelPct', 'valid_pixel_pct'])),
    ndvi: readIndex(raw, 'ndvi', route('ndvi'), sharedCorners),
    ndmi: readIndex(raw, 'ndmi', route('ndmi'), sharedCorners),
  }
}

export async function getObservations(parcelId, signal) {
  const body = await requestJson(
    `/parcels/${encodeURIComponent(parcelId)}/observations?validOnly=true`,
    { signal },
  )
  const list = Array.isArray(body) ? body : body?.observations
  if (!Array.isArray(list)) throw new Error('The observations API returned an invalid list.')
  return list
    .map((raw) => normalizeObservation(raw, parcelId))
    .filter((observation) => observation.id && observation.date && observation.valid)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function toOverlay(observation, indexName) {
  const info = observation?.[indexName]
  if (!info?.overlayUrl || !info.corners) return null
  return { url: info.overlayUrl, coordinates: info.corners, lo: info.lo, hi: info.hi }
}

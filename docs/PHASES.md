# AgriDeep Implementation Phases

## Phase 1 - Raster correctness

Changed the satellite worker to apply a configurable negative parcel buffer before exports and statistics. `SATELLITE_EDGE_BUFFER_M` defaults to 10 m; zero disables it. Small or empty buffers fall back to the original parcel and add `edge_buffer_skipped_small_parcel`. NDVI export remains 10 m and NDMI export remains 20 m. Earth Engine statistics continue to use `SATELLITE_PROCESSING_SCALE_M` (20 m), while observations expose native export scales as `scale_m.ndvi=10` and `scale_m.ndmi=20`.

Exports clip to the effective geometry and pass it as the download region. `SATELLITE_MIN_VALID_PIXEL_PCT` defaults to 50; observations below the threshold use `invalid_reason=insufficient_valid_pixels` and do not export rasters.

## Phase 2 - Map overlays

The worker renders transparent EPSG:3857 PNG overlays and sidecar JSON files under `overlays/`. Shared stretch is the default and uses the 5th/95th percentile across all values of that index in the run. NDVI uses `YlGn`; NDMI uses `YlGnBu`. Valid pixels use alpha 220 and nodata pixels use alpha 0.

## Phase 3 - Parcel observations

The backend now has an `Observation` JPA entity and repository plus timeline and overlay endpoints:

- `GET /parcels/{parcelId}/observations?from=&to=&validOnly=true`
- `GET /parcels/{parcelId}/observations/{observationId}/overlay/{index}.png`

Completed worker events upsert observations by `(parcel_id, image_id)`. Repeated terminal events are ignored. Analysis creation increments the effective start date to the day after the latest observation unless `force=true`.

## Phase 4 - Storage

The backend defines `ArtifactStorage` and a local-filesystem implementation rooted at `agrideep.analysis.output-directory`. Keys must stay below the configured base directory. `agridgeep.storage.type=local` is the extension point for future storage backends.

## Phase 5-8 assumptions and remaining work

Full JWT/user ownership, Flyway baseline/migrations, and the threaded pika/DLQ implementation require additional dependencies and integration. These phases are not yet complete in this working tree. The canonical compose file is `compose.yaml`; `docker-compose.yml` was removed. The satellite Dockerfile mounts credentials only at runtime.

## Phase 9 - Frontend wording

The heatmap scale now uses "Lower greenness" / "Higher greenness", and missing imagery shows "No image yet". Raw NDVI/NDMI numbers are placed in an expandable Technical details section.

## Environment variables

- `SATELLITE_EDGE_BUFFER_M` (default `10`)
- `SATELLITE_MIN_VALID_PIXEL_PCT` (default `50`)
- `STORAGE_BACKEND` (local only)
- `AGRIDEEP_STORAGE_TYPE` (local only)
- `AGRIDEEP_JWT_SECRET` (reserved for JWT configuration)

## Run and test

```powershell
docker compose up --build
cd backend && .\mvnw test
cd satellite && pytest -q
cd frontend && npm run lint
```

## Secrets

Never commit `.env`, Earth Engine credential files, JWT secrets, or private keys. `.env` and `/secrets/` are ignored. If credentials were previously tracked, remove them with `git rm --cached` and rotate them; repository history must be cleaned separately by the owner.

"""MapLibre-ready transparent raster overlays."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Iterable

import matplotlib.pyplot as plt
import numpy as np
import rasterio
from PIL import Image
from rasterio.features import geometry_mask
from rasterio.enums import Resampling
from rasterio.transform import array_bounds
from rasterio.warp import (
    calculate_default_transform,
    reproject,
    transform,
    transform_geom,
)


def _valid_values(array: np.ndarray) -> np.ndarray:
    masked = np.ma.asarray(array)
    data = np.asarray(np.ma.getdata(masked), dtype=np.float32).ravel()
    mask = np.ma.getmaskarray(masked).ravel()
    return data[~mask & np.isfinite(data)]


def _corners(
    dst_transform: rasterio.Affine,
    width: int,
    height: int,
) -> list[list[float]]:
    left, bottom, right, top = array_bounds(height, width, dst_transform)
    lon, lat = transform(
        "EPSG:3857",
        "EPSG:4326",
        [left, right, right, left],
        [top, top, bottom, bottom],
    )
    return [[float(x), float(y)] for x, y in zip(lon, lat)]


def generate_overlays(
    geotiff_paths: Iterable[Path],
    observations: list[dict],
    output_dir: Path,
    geometry: dict[str, Any],
    *,
    stretch_mode: str = "shared",
) -> list[dict]:
    """Render one transparent PNG and sidecar for each exported raster."""
    stretch_mode = stretch_mode if stretch_mode in {"shared", "per_date"} else "shared"
    projected_geometry = transform_geom("EPSG:4326", "EPSG:3857", geometry)
    overlays_dir = output_dir / "overlays"
    overlays_dir.mkdir(parents=True, exist_ok=True)
    geotiffs = [Path(path) for path in geotiff_paths]
    grouped: dict[str, list[Path]] = {"ndvi": [], "ndmi": []}
    for path in geotiffs:
        index = path.name.split("_", 1)[0].lower()
        if index in grouped:
            grouped[index].append(path)

    shared_ranges: dict[str, tuple[float, float]] = {}
    for index_name, paths in grouped.items():
        values: list[np.ndarray] = []
        for path in paths:
            with rasterio.open(path) as source:
                _, _, data = _reproject_raster(source, projected_geometry)
                values.append(_valid_values(data))
        all_values = (
            np.concatenate(values) if values and any(value.size for value in values)
            else np.array([], dtype=np.float32)
        )
        if all_values.size:
            lo = float(np.nanpercentile(all_values, 5))
            hi = float(np.nanpercentile(all_values, 95))
        else:
            lo, hi = -1.0 if index_name == "ndvi" else -0.5, (
                1.0 if index_name == "ndvi" else 0.5
            )
        if hi == lo:
            pad = max(abs(lo) * 0.01, 0.01)
            lo, hi = lo - pad, hi + pad
        shared_ranges[index_name] = (lo, hi)

    artifacts: list[dict] = []
    cmap_names = {"ndvi": "YlGn", "ndmi": "YlGnBu"}
    by_date = {item["date"]: item for item in observations}
    for index_name, paths in grouped.items():
        colormap = plt.get_cmap(cmap_names[index_name])
        for path in paths:
            parts = path.stem.split("_")
            date_token = next((part for part in parts if len(part) == 8 and part.isdigit()), "")
            date = (
                f"{date_token[:4]}-{date_token[4:6]}-{date_token[6:]}"
                if date_token
                else ""
            )
            observation = by_date.get(date, {})
            timestamp = "_".join(parts[2:]) or "image"
            png_name = f"{index_name}_{date_token}_{timestamp}.png"
            png_path = overlays_dir / png_name

            with rasterio.open(path) as source:
                dst_transform, dst_crs, data = _reproject_raster(
                    source, projected_geometry
                )
                height, width = data.shape
            corners = _corners(dst_transform, width, height)
            valid = _valid_values(data)
            if stretch_mode == "per_date" and valid.size:
                lo = float(np.nanpercentile(valid, 5))
                hi = float(np.nanpercentile(valid, 95))
                if hi == lo:
                    pad = max(abs(lo) * 0.01, 0.01)
                    lo, hi = lo - pad, hi + pad
            else:
                lo, hi = shared_ranges[index_name]

            normalized = np.ma.asarray(data, dtype=np.float32)
            scaled = (normalized.filled(np.nan) - lo) / (hi - lo)
            scaled = np.clip(np.nan_to_num(scaled, nan=0.0), 0.0, 1.0)
            rgba = colormap(scaled)
            valid_mask = ~np.ma.getmaskarray(normalized) & np.isfinite(normalized.filled(np.nan))
            rgba[..., 3] = np.where(valid_mask, 220 / 255.0, 0.0)
            rgba = (rgba * 255).astype(np.uint8)
            Image.fromarray(rgba, mode="RGBA").save(png_path)

            meta = {
                "index": index_name,
                "date": date,
                "image_id": str(observation.get("image_id", "")),
                "coordinates": corners,
                "lo": lo,
                "hi": hi,
                "stretch_mode": stretch_mode,
                "colormap": cmap_names[index_name],
                "valid_pixel_pct": float(observation.get("valid_pixel_pct", 0.0)),
            }
            meta_path = png_path.with_suffix(".json")
            meta_path.write_text(
                json.dumps(meta, indent=2, ensure_ascii=False, allow_nan=False) + "\n",
                encoding="utf-8",
            )
            artifacts.append({
                "index": index_name,
                "date": date,
                "image_id": meta["image_id"],
                "png": str(png_path),
                "meta": str(meta_path),
                "coordinates": meta["coordinates"],
                "lo": lo,
                "hi": hi,
                "valid_pixel_pct": meta["valid_pixel_pct"],
            })
    return artifacts


def _reproject_raster(
    source: rasterio.io.DatasetReader,
    geometry: dict[str, Any],
) -> tuple[rasterio.Affine, str, np.ndarray]:
    dst_transform, dst_width, dst_height = calculate_default_transform(
        source.crs,
        "EPSG:3857",
        source.width,
        source.height,
        *source.bounds,
    )
    destination = np.full((dst_height, dst_width), np.nan, dtype=np.float32)
    reproject(
        source=np.ma.asarray(source.read(1), dtype=np.float32).filled(np.nan),
        destination=destination,
        src_transform=source.transform,
        src_crs=source.crs,
        src_nodata=source.nodata,
        dst_transform=dst_transform,
        dst_crs="EPSG:3857",
        dst_nodata=np.nan,
        resampling=Resampling.nearest,
    )
    outside = geometry_mask(
        [geometry],
        out_shape=destination.shape,
        transform=dst_transform,
    )
    destination[outside] = np.nan
    return dst_transform, "EPSG:3857", destination

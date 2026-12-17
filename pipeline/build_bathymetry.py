"""Produit la carte d'altitude mondiale de la couche bathymétrique depuis GEBCO_2026.

Usage : uv run --locked build_bathymetry.py (voir README.md).
"""

import argparse
import hashlib
import json
import time
import urllib.request
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

VERSION = "GEBCO_2026"
DATASET_URL = (
    "https://dap.ceda.ac.uk/thredds/dodsC/bodc/gebco/global/gebco_2026/"
    "ice_surface_elevation/netcdf/GEBCO_2026.nc"
)
SOURCE_WIDTH, SOURCE_HEIGHT = 86400, 43200
# Un point sur 5 dans chaque axe : assez dense pour une vraie moyenne, 25 fois moins de points.
STRIDE = 5
BAND_ROWS = 480  # lignes lues par requête, après sous-échantillonnage
MAX_PARALLEL = 4  # service public : rester raisonnable
MAX_ASSET_BYTES = 10_000_000

HERE = Path(__file__).resolve().parent
CACHE_DIR = HERE / ".cache" / f"{VERSION}-stride{STRIDE}"
OUTPUT_DIR = HERE.parent / "src" / "data" / "bathymetry"


def parse_dods(payload: bytes, expected: int) -> np.ndarray:
    """Décode une réponse DAP2 : en-tête texte, longueur répétée deux fois, Int16 sur 4 octets."""
    marker = b"\nData:\n"
    start = payload.find(marker)
    if start < 0:
        raise ValueError(f"réponse OPeNDAP inattendue : {payload[:200]!r}")
    start += len(marker)
    count = int.from_bytes(payload[start : start + 4], "big")
    if count != expected:
        raise ValueError(f"{count} valeurs reçues, {expected} attendues")
    return np.frombuffer(payload, ">i4", count, start + 8).astype("<i2")


def fetch_band(first_row: int) -> np.ndarray:
    """Lit une bande de lignes (ordre sud vers nord), depuis le cache si elle y est."""
    cached = CACHE_DIR / f"band-{first_row:05d}.npy"
    if cached.exists():
        return np.load(cached)
    offset = STRIDE // 2
    last_row = first_row + BAND_ROWS * STRIDE - 1
    url = (
        f"{DATASET_URL}.dods?elevation.elevation"
        f"[{first_row + offset}:{STRIDE}:{last_row}]"
        f"[{offset}:{STRIDE}:{SOURCE_WIDTH - 1}]"
    )
    width = SOURCE_WIDTH // STRIDE
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=120) as response:
                band = parse_dods(response.read(), BAND_ROWS * width).reshape(BAND_ROWS, width)
            break
        except (OSError, ValueError) as error:
            if attempt == 3:
                raise
            print(f"bande {first_row} : {error}, nouvel essai", flush=True)
            time.sleep(5 * (attempt + 1))
    partial = cached.with_suffix(".tmp.npy")
    np.save(partial, band)
    partial.replace(cached)
    return band


def area_mean(values: np.ndarray, size: int) -> np.ndarray:
    """Moyenne par surface le long du premier axe, avec un rapport de tailles non entier."""
    length = values.shape[0]
    cumulative = np.vstack([np.zeros((1, values.shape[1])), np.cumsum(values, 0, dtype="f8")])
    edges = np.linspace(0, length, size + 1)
    index = np.minimum(edges.astype(int), length - 1)
    fraction = (edges - index)[:, None]
    at_edges = cumulative[index] * (1 - fraction) + cumulative[index + 1] * fraction
    return np.diff(at_edges, axis=0) / (length / size)


def encode(heights: np.ndarray) -> bytes:
    """Delta horizontal, zigzag, plan des octets faibles puis des octets forts, zlib."""
    delta = np.diff(heights.astype("i4"), axis=1, prepend=0)
    zigzag = np.where(delta >= 0, delta * 2, -delta * 2 - 1).astype("u2")
    planes = (zigzag & 0xFF).astype("u1").tobytes() + (zigzag >> 8).astype("u1").tobytes()
    return zlib.compress(planes, 9)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width", type=int, default=4096, help="largeur, hauteur = moitié")
    width = parser.parse_args().width
    height = width // 2

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    starts = range(0, SOURCE_HEIGHT, BAND_ROWS * STRIDE)
    with ThreadPoolExecutor(MAX_PARALLEL) as pool:
        source = np.vstack(list(pool.map(fetch_band, starts)))
    print(f"source lue : {source.shape}, de {source.min()} à {source.max()} m", flush=True)

    heights = np.rint(area_mean(area_mean(source, height).T, width).T).astype("<i2")
    payload = encode(heights)
    if len(payload) > MAX_ASSET_BYTES:
        raise SystemExit(f"asset de {len(payload)} octets, au-dessus de {MAX_ASSET_BYTES}")

    name = f"gebco-2026-{width}x{height}"
    metadata = {
        "version": VERSION,
        "width": width,
        "height": height,
        "min": int(heights.min()),
        "max": int(heights.max()),
        "unit": "m",
        "projection": "equirectangular",
        "rowOrder": "south-to-north",
        "encoding": "delta-x, zigzag uint16, byte planes (low, high), zlib",
        "sourceStride": STRIDE,
        "sourceMin": int(source.min()),
        "sourceMax": int(source.max()),
        "heightsSha256": hashlib.sha256(heights.tobytes()).hexdigest(),
    }
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUTPUT_DIR / f"{name}.bin").write_bytes(payload)
    (OUTPUT_DIR / f"{name}.json").write_text(json.dumps(metadata, indent=2) + "\n")
    print(f"{name} : {len(payload) / 1e6:.2f} Mo, de {heights.min()} à {heights.max()} m")


if __name__ == "__main__":
    main()

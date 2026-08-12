"""Generate synthetic historical ride data for offline model training (Chennai / TN)."""

from __future__ import annotations

import csv
import math
import random
from itertools import combinations
from pathlib import Path

ZONE_CENTROIDS = {
    "anna_nagar": (13.085, 80.2101),
    "t_nagar": (13.0418, 80.2341),
    "adyar": (13.0012, 80.2565),
    "velachery": (12.975, 80.2212),
    "omr": (12.899, 80.2279),
    "airport": (12.9941, 80.1709),
    "egmore": (13.0732, 80.2609),
    "porur": (13.0358, 80.1562),
    "tambaram": (12.9249, 80.1),
    "default": (13.0827, 80.2707),
}

ZONES = list(ZONE_CENTROIDS.keys())


def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    earth_radius_km = 6371.0
    lat1, lng1 = math.radians(a[0]), math.radians(a[1])
    lat2, lng2 = math.radians(b[0]), math.radians(b[1])
    d_lat = lat2 - lat1
    d_lng = lng2 - lng1
    h = math.sin(d_lat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(d_lng / 2) ** 2
    return earth_radius_km * 2 * math.atan2(math.sqrt(h), math.sqrt(1 - h))


ZONE_DISTANCES = {
    tuple(sorted((za, zb))): round(
        max(1.5, haversine_km(ZONE_CENTROIDS[za], ZONE_CENTROIDS[zb])), 2
    )
    for za, zb in combinations(ZONES, 2)
}

PROVIDERS = {
    "uber": {"base": 45, "per_km": 18, "eta_base": 4, "eta_per_km": 2.2},
    "ola": {"base": 40, "per_km": 16, "eta_base": 5, "eta_per_km": 2.4},
    "rapido": {"base": 25, "per_km": 10, "eta_base": 3, "eta_per_km": 1.8},
}

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
PEAK_HOURS = {8, 9, 17, 18, 19, 20}

OUTPUT_PATH = Path(__file__).resolve().parent / "data" / "historical_rides.csv"
NUM_ROWS = 2500
RNG = random.Random(42)


def zone_distance(a: str, b: str) -> float:
    if a == b:
        return round(RNG.uniform(1.5, 3.5), 2)
    key = tuple(sorted((a, b)))
    base = ZONE_DISTANCES.get(key, 10.0)
    return round(max(1.0, base + RNG.uniform(-1.5, 1.5)), 2)


def surge_multiplier(hour: int, day: str) -> float:
    mult = 1.0
    if hour in PEAK_HOURS:
        mult += 0.25
    if day in ("Fri", "Sat"):
        mult += 0.1
    if hour >= 22 or hour <= 5:
        mult += 0.15
    return mult


def generate_row() -> dict:
    pickup = RNG.choice(ZONES)
    drop = RNG.choice([z for z in ZONES if z != pickup] or ZONES)
    provider = RNG.choice(list(PROVIDERS.keys()))
    cfg = PROVIDERS[provider]
    distance = zone_distance(pickup, drop)
    hour = RNG.randint(0, 23)
    day = RNG.choice(DAYS)
    surge = surge_multiplier(hour, day)

    fare = (cfg["base"] + cfg["per_km"] * distance) * surge + RNG.uniform(-15, 20)
    eta = cfg["eta_base"] + cfg["eta_per_km"] * distance
    if hour in PEAK_HOURS:
        eta *= 1.3
    eta += RNG.uniform(-3, 5)

    return {
        "provider": provider,
        "pickup_zone": pickup,
        "drop_zone": drop,
        "distance_km": distance,
        "hour_of_day": hour,
        "day_of_week": day,
        "actual_fare": round(max(fare, 25.0), 2),
        "actual_eta": max(1, int(round(eta))),
    }


def main() -> None:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "provider",
        "pickup_zone",
        "drop_zone",
        "distance_km",
        "hour_of_day",
        "day_of_week",
        "actual_fare",
        "actual_eta",
    ]
    rows = [generate_row() for _ in range(NUM_ROWS)]
    with OUTPUT_PATH.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} rows to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()

"""Generate synthetic historical ride data aligned with the Node pricing model."""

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

ZONE_PROFILES = {
    "anna_nagar": {"demand": 0.55, "traffic": 0.50, "fare_multiplier": 1.04, "eta_multiplier": 1.05},
    "t_nagar": {"demand": 0.82, "traffic": 0.78, "fare_multiplier": 1.16, "eta_multiplier": 1.18},
    "adyar": {"demand": 0.60, "traffic": 0.55, "fare_multiplier": 1.06, "eta_multiplier": 1.08},
    "velachery": {"demand": 0.58, "traffic": 0.62, "fare_multiplier": 1.05, "eta_multiplier": 1.10},
    "omr": {"demand": 0.70, "traffic": 0.80, "fare_multiplier": 1.12, "eta_multiplier": 1.22},
    "airport": {"demand": 0.75, "traffic": 0.65, "fare_multiplier": 1.14, "eta_multiplier": 1.12},
    "egmore": {"demand": 0.68, "traffic": 0.70, "fare_multiplier": 1.10, "eta_multiplier": 1.14},
    "porur": {"demand": 0.52, "traffic": 0.58, "fare_multiplier": 1.03, "eta_multiplier": 1.08},
    "tambaram": {"demand": 0.50, "traffic": 0.55, "fare_multiplier": 1.02, "eta_multiplier": 1.06},
    "default": {"demand": 0.50, "traffic": 0.50, "fare_multiplier": 1.00, "eta_multiplier": 1.00},
}

PROVIDER_PRICING = {
    "uber": {
        "min_fare": 40,
        "peak_lift": 0.25,
        "weekend_lift": 0.10,
        "night_lift": 0.08,
        "demand_coeff": 0.35,
        "surge_min": 0.85,
        "surge_max": 1.4,
        "vehicles": {
            "Go": {"base": 45, "per_km": 14, "per_min": 1.4, "wait_min": 4},
            "Premier": {"base": 75, "per_km": 20, "per_min": 2.0, "wait_min": 3},
            "Auto": {"base": 32, "per_km": 12, "per_min": 1.0, "wait_min": 6},
        },
    },
    "ola": {
        "min_fare": 35,
        "peak_lift": 0.22,
        "weekend_lift": 0.10,
        "night_lift": 0.07,
        "demand_coeff": 0.32,
        "surge_min": 0.85,
        "surge_max": 1.35,
        "vehicles": {
            "Mini": {"base": 40, "per_km": 13, "per_min": 1.2, "wait_min": 5},
            "Sedan": {"base": 60, "per_km": 17, "per_min": 1.6, "wait_min": 4},
            "Bike": {"base": 22, "per_km": 8, "per_min": 0.7, "wait_min": 7},
        },
    },
    "rapido": {
        "min_fare": 30,
        "peak_lift": 0.28,
        "weekend_lift": 0.12,
        "night_lift": 0.10,
        "demand_coeff": 0.40,
        "surge_min": 0.90,
        "surge_max": 1.50,
        "vehicles": {
            "Bike": {"base": 22, "per_km": 8, "per_min": 0.7, "wait_min": 8},
            "Auto": {"base": 30, "per_km": 11, "per_min": 0.95, "wait_min": 7},
            "Cab": {"base": 48, "per_km": 15, "per_min": 1.4, "wait_min": 6},
        },
    },
}

ZONES = list(ZONE_CENTROIDS.keys())
DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
PEAK_HOURS = {8, 9, 17, 18, 19, 20}
WEEKEND_DAYS = {"Sat", "Sun"}
NIGHT_HOURS = {0, 1, 2, 3, 4, 5, 22, 23}

OUTPUT_PATH = Path(__file__).resolve().parent / "data" / "historical_rides.csv"
NUM_ROWS = 2500
RNG = random.Random(42)


def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    earth_radius_km = 6371.0
    lat1, lng1 = math.radians(a[0]), math.radians(a[1])
    lat2, lng2 = math.radians(b[0]), math.radians(b[1])
    d_lat = lat2 - lat1
    d_lng = lng2 - lng1
    h = math.sin(d_lat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(d_lng / 2) ** 2
    return earth_radius_km * 2 * math.atan2(math.sqrt(h), math.sqrt(1 - h))


ZONE_DISTANCES = {
    tuple(sorted((za, zb))): round(max(1.5, haversine_km(ZONE_CENTROIDS[za], ZONE_CENTROIDS[zb])), 2)
    for za, zb in combinations(ZONES, 2)
}


def zone_distance(a: str, b: str) -> float:
    if a == b:
        return round(RNG.uniform(1.5, 3.5), 2)
    key = tuple(sorted((a, b)))
    base = ZONE_DISTANCES.get(key, 10.0)
    return round(max(1.0, base + RNG.uniform(-1.5, 1.5)), 2)


def clamp(value: float, low: float, high: float) -> float:
    return min(high, max(low, value))


def zone_context(pickup: str, drop: str, hour: int, day: str) -> dict:
    pickup_p = ZONE_PROFILES[pickup]
    drop_p = ZONE_PROFILES[drop]
    is_peak = hour in PEAK_HOURS
    is_weekend = day in WEEKEND_DAYS
    demand = (pickup_p["demand"] + drop_p["demand"]) / 2
    traffic = (pickup_p["traffic"] + drop_p["traffic"]) / 2
    if is_peak:
        demand += 0.18
        traffic += 0.22
    if is_weekend:
        demand += 0.08
    demand = clamp(demand, 0, 1)
    traffic = clamp(traffic, 0, 1)
    fare_mult = ((pickup_p["fare_multiplier"] + drop_p["fare_multiplier"]) / 2) * (1 + traffic * 0.08)
    eta_mult = ((pickup_p["eta_multiplier"] + drop_p["eta_multiplier"]) / 2) * (1 + traffic * 0.15)
    return {
        "is_peak": is_peak,
        "is_weekend": is_weekend,
        "is_night": hour in NIGHT_HOURS,
        "demand": round(demand, 4),
        "traffic": round(traffic, 4),
        "fare_multiplier": fare_mult,
        "eta_multiplier": eta_mult,
    }


def calc_surge(cfg: dict, ctx: dict) -> float:
    surge = 1 + (ctx["demand"] - 0.5) * cfg["demand_coeff"]
    if ctx["is_peak"]:
        surge += cfg["peak_lift"]
    if ctx["is_weekend"]:
        surge += cfg["weekend_lift"]
    if ctx["is_night"]:
        surge += cfg["night_lift"]
    return round(clamp(surge, cfg["surge_min"], cfg["surge_max"]), 2)


def generate_row() -> dict:
    pickup = RNG.choice(ZONES)
    drop = RNG.choice([z for z in ZONES if z != pickup] or ZONES)
    provider = RNG.choice(list(PROVIDER_PRICING.keys()))
    cfg = PROVIDER_PRICING[provider]
    vehicle_type = RNG.choice(list(cfg["vehicles"].keys()))
    rates = cfg["vehicles"][vehicle_type]
    distance = zone_distance(pickup, drop)
    hour = RNG.randint(0, 23)
    day = RNG.choice(DAYS)
    ctx = zone_context(pickup, drop, hour, day)
    duration = max(3, round((distance / 25) * 60))
    surge = calc_surge(cfg, ctx)
    baseline = rates["base"] + rates["per_km"] * distance + rates["per_min"] * duration
    fare = max(cfg["min_fare"], baseline * surge * ctx["fare_multiplier"]) + RNG.uniform(-8, 8)
    eta = max(1, round(rates["wait_min"] + duration * ctx["eta_multiplier"] + RNG.uniform(-2, 2)))

    return {
        "provider": provider,
        "vehicle_type": vehicle_type,
        "pickup_zone": pickup,
        "drop_zone": drop,
        "distance_km": distance,
        "duration_min": duration,
        "hour_of_day": hour,
        "day_of_week": day,
        "is_weekend": int(ctx["is_weekend"]),
        "is_peak": int(ctx["is_peak"]),
        "demand": ctx["demand"],
        "traffic": ctx["traffic"],
        "actual_fare": round(max(fare, 20.0), 2),
        "actual_eta": eta,
    }


def main() -> None:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "provider",
        "vehicle_type",
        "pickup_zone",
        "drop_zone",
        "distance_km",
        "duration_min",
        "hour_of_day",
        "day_of_week",
        "is_weekend",
        "is_peak",
        "demand",
        "traffic",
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

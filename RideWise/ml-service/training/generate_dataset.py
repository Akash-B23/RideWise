"""Generate synthetic historical ride data for offline model training."""

from __future__ import annotations

import csv
import random
from pathlib import Path

ZONES = [
    "koramangala",
    "indiranagar",
    "whitefield",
    "mg_road",
    "jayanagar",
    "hebbal",
    "electronic_city",
    "yelahanka",
    "banashankari",
    "default",
]

ZONE_DISTANCES = {
    ("koramangala", "indiranagar"): 6.5,
    ("koramangala", "whitefield"): 14.0,
    ("koramangala", "mg_road"): 7.0,
    ("koramangala", "jayanagar"): 5.5,
    ("koramangala", "hebbal"): 16.0,
    ("koramangala", "electronic_city"): 12.0,
    ("koramangala", "yelahanka"): 22.0,
    ("koramangala", "banashankari"): 8.0,
    ("indiranagar", "whitefield"): 12.5,
    ("indiranagar", "mg_road"): 5.0,
    ("indiranagar", "jayanagar"): 9.0,
    ("indiranagar", "hebbal"): 11.0,
    ("indiranagar", "electronic_city"): 18.0,
    ("indiranagar", "yelahanka"): 17.0,
    ("indiranagar", "banashankari"): 12.0,
    ("whitefield", "mg_road"): 14.2,
    ("whitefield", "jayanagar"): 18.0,
    ("whitefield", "hebbal"): 20.0,
    ("whitefield", "electronic_city"): 28.0,
    ("whitefield", "yelahanka"): 24.0,
    ("whitefield", "banashankari"): 20.0,
    ("mg_road", "jayanagar"): 6.0,
    ("mg_road", "hebbal"): 10.0,
    ("mg_road", "electronic_city"): 16.0,
    ("mg_road", "yelahanka"): 15.0,
    ("mg_road", "banashankari"): 9.0,
    ("jayanagar", "hebbal"): 18.0,
    ("jayanagar", "electronic_city"): 10.0,
    ("jayanagar", "yelahanka"): 25.0,
    ("jayanagar", "banashankari"): 4.0,
    ("hebbal", "electronic_city"): 26.0,
    ("hebbal", "yelahanka"): 8.0,
    ("hebbal", "banashankari"): 20.0,
    ("electronic_city", "yelahanka"): 32.0,
    ("electronic_city", "banashankari"): 14.0,
    ("yelahanka", "banashankari"): 28.0,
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

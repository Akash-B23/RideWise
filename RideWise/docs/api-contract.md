# RideWise API Contract

Success envelope: `{ "data": ... }`  
Error envelope: `{ "error": { "message": "...", "code": "..." } }`

Base URL (dev): `http://localhost:5000`

---

## `GET /api/health`

```json
{ "data": { "status": "ok" } }
```

---

## `GET /api/providers`

```json
{
  "data": [
    { "id": "uber", "name": "Uber" },
    { "id": "ola", "name": "Ola" },
    { "id": "rapido", "name": "Rapido" }
  ]
}
```

---

## `POST /api/rides/search`

Request:

```json
{
  "pickup": "Anna Nagar",
  "destination": "T Nagar",
  "preference": "balanced",
  "user_id": 1
}
```

`preference` ∈ `cheapest` | `fastest` | `balanced` | `best_value`. `user_id` optional (defaults to `1`).

Response `201`:

```json
{
  "data": {
    "search_id": 12,
    "pickup": "Anna Nagar",
    "destination": "T Nagar",
    "preference": "balanced",
    "pickup_zone": "anna_nagar",
    "drop_zone": "t_nagar",
    "distance_km": 5.4,
    "duration_min": 18,
    "pickup_coords": { "lat": 13.085, "lng": 80.2101 },
    "destination_coords": { "lat": 13.0418, "lng": 80.2341 },
    "rides": [
      {
        "id": 40,
        "provider": "rapido",
        "fare": 90.83,
        "eta": 13,
        "rating": 4.6,
        "availability": true,
        "vehicle_type": "Bike",
        "recommendation_score": 0.8123,
        "predicted_fare": 90.83,
        "predicted_eta": 13,
        "recommended": true
      }
    ],
    "recommendation": { "...": "same shape as top ride" }
  }
}
```

Notes:

- User-facing `fare` / `eta` are **simulated** RideWise quotes (not live provider prices). ML output is additive in `predicted_*`. When a prediction is within the MAPE threshold, ranking uses `ranking_fare` / `ranking_eta` from ML; otherwise it falls back to the simulated quote and sets `prediction_used_for_ranking` to false.
- DB stores that distance-based quote in `ride_results.fare` / `eta`. ML output (when available) is additive in `predicted_*` and does not replace the displayed fare.
- If the ML service is unreachable, search still succeeds (soft fallback).
- `distance_km` and `duration_min` are shared across all providers (same road route). Coords come from Nominatim geocoding; distance/duration from OpenRouteService Directions (`driving-car`). If ORS is unavailable or the key is missing/rate-limited, a straight-line (haversine) estimate is used and a warning is logged — the search still succeeds.
- If Nominatim cannot resolve pickup or destination, the API returns `400` with `LOCATION_NOT_FOUND`.

---

## `GET /api/recommendation/:id`

`:id` is `search_id`.

```json
{
  "data": {
    "search_id": 12,
    "pickup": "Anna Nagar",
    "destination": "T Nagar",
    "preference": "balanced",
    "created_at": "...",
    "pickup_zone": "anna_nagar",
    "drop_zone": "t_nagar",
    "distance_km": 5.4,
    "duration_min": 18,
    "pickup_coords": { "lat": 13.085, "lng": 80.2101 },
    "destination_coords": { "lat": 13.0418, "lng": 80.2341 },
    "rides": [],
    "recommendation": {},
    "explanation": [
      "Lowest fare among all available options",
      "Best match for your \"balanced\" preference"
    ]
  }
}
```

`explanation` remains a string array (template builder). LLM explanations are deferred. Route fields match search (Nominatim + ORS, with heuristic fallback if geocoding fails on this read).

---

## `GET /api/history`

Optional query: `?user_id=1`

```json
{
  "data": [
    {
      "id": 12,
      "user_id": 1,
      "pickup": "Anna Nagar",
      "destination": "T Nagar",
      "preference": "balanced",
      "created_at": "...",
      "rides": [
        {
          "id": 40,
          "provider": "rapido",
          "fare": 90.83,
          "eta": 13,
          "rating": 4.6,
          "availability": true,
          "vehicle_type": "Bike",
          "recommendation_score": 0.8123,
          "predicted_fare": 90.83,
          "predicted_eta": 13
        }
      ]
    }
  ]
}
```

---

## ML service (separate, `:8000`)

### `POST http://localhost:8000/predict`

```json
{
  "provider": "uber",
  "pickup_zone": "koramangala",
  "drop_zone": "indiranagar",
  "distance_km": 8.2,
  "hour_of_day": 18,
  "day_of_week": "Fri"
}
```

```json
{ "predicted_fare": 231.5, "predicted_eta": 6 }
```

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
  "pickup": "Koramangala",
  "destination": "Indiranagar",
  "preference": "balanced",
  "user_id": 1
}
```

`preference` ∈ `cheapest` | `fastest` | `balanced`. `user_id` optional (defaults to `1`).

Response `201`:

```json
{
  "data": {
    "search_id": 12,
    "pickup": "Koramangala",
    "destination": "Indiranagar",
    "preference": "balanced",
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

- User-facing `fare` / `eta` are ML-predicted when the ML service is up; otherwise they equal the mock base.
- DB still stores mock base in `ride_results.fare` / `eta` and ML output in `predicted_*`.
- If the ML service is unreachable, search still succeeds (soft fallback).

---

## `GET /api/recommendation/:id`

`:id` is `search_id`.

```json
{
  "data": {
    "search_id": 12,
    "pickup": "Koramangala",
    "destination": "Indiranagar",
    "preference": "balanced",
    "created_at": "...",
    "rides": [],
    "recommendation": {},
    "explanation": [
      "Lowest fare among all available options",
      "Best match for your \"balanced\" preference"
    ]
  }
}
```

`explanation` remains a string array (template builder). LLM explanations are deferred.

---

## `GET /api/history`

Optional query: `?user_id=1`

```json
{
  "data": [
    {
      "id": 12,
      "user_id": 1,
      "pickup": "Koramangala",
      "destination": "Indiranagar",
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

# RideWise — Project Overview

This document explains what RideWise is, how it is built, how a request flows through the system, what AI/ML is used, and how fares are calculated.

---

## 1. What is this project?

**RideWise** is a full-stack ride comparison and recommendation app focused on **Chennai**.

Instead of opening Uber, Ola, and Rapido separately, a user enters:

- **Pickup** area
- **Destination** area
- **Preference**: `cheapest` | `fastest` | `balanced`

RideWise then:

1. Estimates route distance and duration
2. Generates simulated fare/ETA quotes for Uber, Ola, and Rapido vehicle types
3. Optionally attaches ML fare/ETA predictions
4. Ranks options with a weighted recommendation engine
5. Explains why the top ride was chosen (template-based, not an LLM)
6. Saves the search so it can be reopened from History

**Booking is not implemented** — the product stops at compare + recommend + history.

### Tech stack

| Layer | Stack | Default port |
| --- | --- | --- |
| Frontend | React, Vite, Tailwind, React Router, Axios, Leaflet | `5173` |
| Backend | Node.js, Express, `pg` (PostgreSQL) | `5000` |
| ML service | Python, FastAPI, scikit-learn | `8000` |
| Database | PostgreSQL (`ride_searches`, `ride_results`) | — |

---

## 2. Architecture

```
┌─────────────────────┐
│   React client      │
│  (search / map /    │
│   recommend / hist) │
└──────────┬──────────┘
           │ REST (/api/*)
           v
┌─────────────────────┐
│  Express backend    │
│  routes → controllers│
│  → services         │
└──┬───────┬───────┬──┘
   │       │       │
   │       │       └──► PostgreSQL
   │       │
   │       ├──► Provider mocks (Uber / Ola / Rapido)
   │       │      + shared pricing.js
   │       │
   │       └──► Geolocation
   │              (Nominatim + OpenRouteService / haversine)
   │
   └──► FastAPI ML service (/predict)
          GradientBoostingRegressor (fare + ETA)
```

### Main folders

```
RideWise/
├── client/                 # React UI
│   └── src/pages/          # Landing, Home (search), Recommendation, History, Compare
├── server/
│   └── src/
│       ├── routes/         # /api/rides, /recommendation, /history, /providers
│       ├── controllers/
│       ├── services/
│       │   ├── rides.service.js
│       │   ├── geolocation.service.js
│       │   ├── mlClient.js
│       │   └── providers/  # uber / ola / rapido + pricing.js
│       └── recommendation/ # scoring.js + weights.js (pure, no DB/HTTP)
├── ml-service/
│   ├── app/                # FastAPI serving
│   ├── training/           # dataset + train scripts
│   └── models/             # saved_model.pkl
├── database/schema.sql
└── docs/
```

### How the pieces connect

1. **Client → Server** — Axios to `VITE_API_URL` (e.g. `http://localhost:5000`)
2. **Server → ML** — `mlClient.js` POSTs to `ML_SERVICE_URL/predict` with timeout `ML_TIMEOUT_MS`
3. **Server → Postgres** — persists each search and its ride results
4. **Server → routing APIs** — Nominatim for geocoding; OpenRouteService for road distance (`ORS_API_KEY`); haversine fallback if ORS fails

---

## 3. Application flow

### User journey

```
Landing (/)
   → Search (/search)  — pickup, destination, preference
      → POST /api/rides/search
         → navigate to /recommendation/:searchId
            → GET /api/recommendation/:id
            → optional compare view (?view=compare)
   → History (/history)
      → GET /api/history  — reopen past searches
```

### End-to-end search flow (backend)

```
1. Validate pickup/destination (must resolve to different Chennai zones)
2. resolveTripRoute()
     - geocode addresses → lat/lng
     - get road distance/duration (ORS) or haversine fallback
     - build features: zones, distance_km, hour_of_day, day_of_week
3. Call Uber / Ola / Rapido getRides() in parallel with route metrics
4. attachPredictions() — optional ML /predict per ride (failures → null, search continues)
5. scoreRides(rides, preference) — rank + mark recommended
6. Persist ride_searches + ride_results in a transaction
7. Return search_id, rides, recommendation
```

### Recommendation page flow

- Loads stored rides for the search id
- Picks recommendation (prefer first available, else top ride)
- Builds a **template explanation** (cheapest / faster / preference match) — not generative AI
- Re-resolves route coords for the Leaflet map

---

## 4. What “AI” is used here?

RideWise uses **two intelligent layers**. Neither is a large language model today.

| Capability | Type | Where | Notes |
| --- | --- | --- | --- |
| Fare / ETA prediction | Supervised ML (regression) | `ml-service` via `mlClient.js` | Optional additive fields `predicted_fare`, `predicted_eta` |
| Best-ride ranking | Deterministic weighted scoring | `server/src/recommendation/` | Preference weights + min-max normalization |
| Why this ride? | Template strings | `recommendation.controller.js` → `buildExplanation` | LLM explanations are deferred |

**Important:** Recommendation scoring uses the **provider-simulated** `fare` and `eta`, not the ML `predicted_*` values. ML predictions are attached for display/storage and do not replace the scored quotes.

---

## 5. ML algorithms

### Algorithm

Two separate **scikit-learn `GradientBoostingRegressor`** models:

- `fare_model` → predicts `actual_fare`
- `eta_model` → predicts `actual_eta`

Typical training settings (`training/train_model.py`):

- `n_estimators=120`
- `learning_rate=0.08`
- `max_depth=3`
- `random_state=42`

### Features

| Feature | Kind |
| --- | --- |
| `provider` | categorical (one-hot) |
| `pickup_zone` | categorical (one-hot) |
| `drop_zone` | categorical (one-hot) |
| `day_of_week` | categorical (one-hot) |
| `distance_km` | numeric |
| `hour_of_day` | numeric |

### Training pipeline

1. **`training/generate_dataset.py`** — synthetic Chennai-style trips with provider base rates, peak/weekend/night **surge**, and noise
2. **`training/train_model.py`** — fit pipelines (OneHotEncoder + Gradient Boosting) and save `models/saved_model.pkl`
3. **`app/main.py`** — FastAPI loads the pickle on startup and serves `POST /predict`

### Inference path

```
rides.service.attachPredictions()
  → mlClient.predictFareEta({ provider, pickup_zone, drop_zone, distance_km, hour_of_day, day_of_week })
    → POST {ML_SERVICE_URL}/predict
      → fare_model.predict / eta_model.predict
      → clamp: predicted_fare ≥ 20, predicted_eta ≥ 1
```

If the ML service is down, times out, or errors for a ride, that ride gets `predicted_fare` / `predicted_eta` = `null` and the overall search still succeeds.

---

## 6. How fare gets calculated

Fares shown for ranking are **simulated market quotes**, not live Uber/Ola/Rapido APIs.

### Step A — Route inputs

`geolocation.service.js`:

1. Match pickup/destination to Chennai zones and geocode (Nominatim)
2. Prefer **OpenRouteService** driving distance + duration
3. If ORS is unavailable → **haversine** estimate with a duration heuristic

Outputs used by pricing: `distanceKm`, `durationMin` (plus zone/time features for ML).

### Step B — Shared formula (`providers/pricing.js`)

```
baseline = base + (distanceKm × perKm) + (durationMin × perMin)
fare     = round( max(minFare, baseline × surge × noise), 2 )

pickupWait = random integer in vehicle wait range
eta        = max(1, pickupWait + round(durationMin))
```

- **surge** — one random draw per provider for that search (within that provider’s band)
- **noise** — small per-vehicle jitter so quotes aren’t identical clones (±4% Uber/Ola, ±5% Rapido)

### Step C — Provider rate cards

#### Uber (`minFare` 40, surge `[0.85, 1.4]`)

| Vehicle | base | perKm | perMin | pickup wait (min) |
| --- | ---: | ---: | ---: | --- |
| Go | 45 | 14 | 1.4 | 3–6 |
| Premier | 75 | 20 | 2.0 | 2–5 |
| Auto | 32 | 12 | 1.0 | 4–8 |

#### Ola (`minFare` 35, surge `[0.85, 1.35]`)

| Vehicle | base | perKm | perMin | pickup wait (min) |
| --- | ---: | ---: | ---: | --- |
| Mini | 40 | 13 | 1.2 | 4–7 |
| Sedan | 60 | 17 | 1.6 | 3–6 |
| Bike | 22 | 8 | 0.7 | 5–9 |

#### Rapido (`minFare` 30, surge `[0.9, 1.5]`)

| Vehicle | base | perKm | perMin | pickup wait (min) |
| --- | ---: | ---: | ---: | --- |
| Bike | 22 | 8 | 0.7 | 6–11 |
| Auto | 30 | 11 | 0.95 | 5–10 |
| Cab | 48 | 15 | 1.4 | 5–9 |

### Step D — Recommendation scoring (not fare calc)

After quotes exist, `scoreRides` normalizes and weights:

| Preference | fare | eta | rating | availability |
| --- | ---: | ---: | ---: | ---: |
| cheapest | 0.60 | 0.20 | 0.10 | 0.10 |
| fastest | 0.20 | 0.60 | 0.10 | 0.10 |
| balanced | 0.35 | 0.35 | 0.15 | 0.15 |

- Fare and ETA: **lower is better** (min-max)
- Rating: **higher is better**
- Availability: `1` if available, else `0`

```
score = w_fare·fareScore + w_eta·etaScore + w_rating·ratingScore + w_avail·availScore
```

Rides are sorted by `recommendation_score` descending; the top ride is marked `recommended: true`.

### ML vs displayed fare (summary)

| Field | Source | Used for ranking? |
| --- | --- | --- |
| `fare` / `eta` | Provider simulation via `pricing.js` | Yes |
| `predicted_fare` / `predicted_eta` | Gradient Boosting ML service | No (additive / optional) |

---

## 7. Key environment variables

| Variable | Service | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | client | Backend base URL |
| `PORT` | server | Express listen port |
| `DATABASE_URL` | server | PostgreSQL connection |
| `ML_SERVICE_URL` | server | FastAPI base URL |
| `ML_TIMEOUT_MS` | server | ML request abort timeout |
| `ORS_API_KEY` | server | OpenRouteService; without it, haversine fallback |

---

## 8. Related docs

- How it works (flow + ML + dataset): [`how-it-works.md`](./how-it-works.md)
- API shapes: [`api-contract.md`](./api-contract.md)
- Setup / features overview: [`../Readme.md`](../Readme.md)
- ML service details: [`../ml-service/README.md`](../ml-service/README.md)

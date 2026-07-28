# RideWise ML Service

Predicts fare and ETA for Uber / Ola / Rapido using an offline-trained scikit-learn model.

## Setup

Use **Python 3.11 or 3.12** (scikit-learn wheels). From `ml-service/`:

```bash
cd ml-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

## Train (once)

```bash
python training/generate_dataset.py
python training/train_model.py
```

This writes `training/data/historical_rides.csv` and `models/saved_model.pkl`.

## Run

From the `ml-service/` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

## Endpoints

- `GET /health` → `{ "status": "ok" }`
- `POST /predict`

Request:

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

Response:

```json
{
  "predicted_fare": 231.5,
  "predicted_eta": 6
}
```

Training code stays under `training/`; serving code under `app/` never trains on request.

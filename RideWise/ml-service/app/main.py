from fastapi import FastAPI

from app.model import load_model, predict
from app.schemas import PredictRequest, PredictResponse

app = FastAPI(title="RideWise ML Service", version="1.0.0")


@app.on_event("startup")
def startup():
    load_model()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict", response_model=PredictResponse)
def predict_endpoint(body: PredictRequest):
    result = predict(
        provider=body.provider,
        pickup_zone=body.pickup_zone,
        drop_zone=body.drop_zone,
        distance_km=body.distance_km,
        hour_of_day=body.hour_of_day,
        day_of_week=body.day_of_week,
    )
    return PredictResponse(**result)

from typing import Literal

from pydantic import BaseModel, Field


DayOfWeek = Literal["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
Provider = Literal["uber", "ola", "rapido"]


class PredictRequest(BaseModel):
    provider: Provider
    pickup_zone: str = Field(..., min_length=1)
    drop_zone: str = Field(..., min_length=1)
    distance_km: float = Field(..., gt=0)
    hour_of_day: int = Field(..., ge=0, le=23)
    day_of_week: DayOfWeek


class PredictResponse(BaseModel):
    predicted_fare: float
    predicted_eta: int

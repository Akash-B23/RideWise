# 🚖 RideWise – Intelligent Multi-Provider Fare Recommendation System

RideWise is a smart ride comparison and recommendation platform that helps users find the most suitable ride across multiple ride-hailing providers such as Uber, Ola, and Rapido.

Instead of manually opening multiple apps to compare fares and waiting times, RideWise aggregates ride information, analyzes multiple factors, and recommends the best ride based on user preferences.

---

# 📌 Features

- 📍 Search rides using pickup and destination locations
- 🚕 Compare rides from multiple providers
- 💰 Compare fares
- ⏱️ Compare estimated arrival time (ETA)
- 🚗 View vehicle types
- ⭐ Compare provider ratings
- 📊 Rank all ride options
- 🧠 Intelligent recommendation engine (Cheapest, Fastest, Balanced, Best Value)
- 📈 Pareto-optimal alternatives and recommendation confidence
- 🧪 Project evaluation dashboard (`/evaluation`)
- 💡 Explanation for every recommendation
- 📝 Store ride search history
- 🗺️ Interactive map using Leaflet

---

# 🖼️ Screenshots

> Add screenshots once the application is completed.

```
docs/
    home.png
    comparison.png
    recommendation.png
```

---

# 🏗️ System Architecture

```
                 +----------------------+
                 |      React App       |
                 |  Tailwind + Leaflet  |
                 +----------+-----------+
                            |
                            |
                       REST API
                            |
                            v
                 +----------------------+
                 |   Express Backend    |
                 |     (Node.js)        |
                 +----------+-----------+
                            |
              -------------------------------
              |              |              |
              v              v              v
         Uber Provider   Ola Provider   Rapido Provider
        (API/Mock Data) (API/Mock Data)(API/Mock Data)
              \             |            /
               \            |           /
                -------------+----------
                             |
                             v
               Recommendation Engine
                             |
                             v
                     PostgreSQL Database
```

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Leaflet.js
- React Leaflet

---

## Backend

- Node.js
- Express.js
- Express REST API
- Postgres.js / node-postgres (pg)
- JavaScript (or TypeScript)

---

## ML Service

- Python + FastAPI
- scikit-learn (Gradient Boosting regressors for fare + ETA)
- Offline training (`ml-service/training/`), served on port `8000`

---

## Database

- PostgreSQL

---

## APIs

- OpenStreetMap
- OpenRouteService
- Ride Provider APIs / Simulated Provider Data
- RideWise ML prediction service (`POST /predict`)

---

# 📂 Project Structure

```
RideWise/
│
├── .cursor/
│   └── rules/                     # Cursor AI project rules (auto-loaded)
│       ├── stack.mdc              # always applied — stack + non-negotiables
│       ├── backend.mdc            # scoped to server/**
│       ├── frontend.mdc           # scoped to client/src/**
│       ├── database.mdc           # scoped to database/** and models/**
│       └── ml-service.mdc         # scoped to ml-service/**
│
├── client/                        # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Layout.jsx
│   │   │   ├── map/
│   │   │   │   └── RideMap.jsx
│   │   │   ├── rideCard/
│   │   │   │   └── RideCard.jsx
│   │   │   └── comparisonTable/
│   │   │       └── ComparisonTable.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Compare.jsx
│   │   │   ├── Recommendation.jsx
│   │   │   ├── History.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/               # Axios API calls
│   │   │   ├── api.js               # Axios instance + base URL
│   │   │   ├── rides.js
│   │   │   └── history.js
│   │   ├── hooks/
│   │   ├── context/
│   │   │   └── RideSearchContext.jsx
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example                 # VITE_API_URL=http://localhost:5000
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                        # Express (Node.js) Backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js               # PostgreSQL connection/pool
│   │   │   └── env.js
│   │   ├── routes/
│   │   │   ├── rides.routes.js
│   │   │   ├── history.routes.js
│   │   │   ├── providers.routes.js
│   │   │   └── recommendation.routes.js
│   │   ├── controllers/
│   │   │   ├── rides.controller.js
│   │   │   ├── history.controller.js
│   │   │   ├── providers.controller.js
│   │   │   └── recommendation.controller.js
│   │   ├── services/
│   │   │   ├── providers/
│   │   │   │   ├── uber.service.js
│   │   │   │   ├── ola.service.js
│   │   │   │   ├── rapido.service.js
│   │   │   │   └── __mocks__/
│   │   │   │       ├── uber.mock.json
│   │   │   │       ├── ola.mock.json
│   │   │   │       └── rapido.mock.json
│   │   │   ├── geolocation.service.js
│   │   │   ├── mlClient.js          # FastAPI /predict client
│   │   │   └── rides.service.js
│   │   ├── recommendation/
│   │   │   ├── scoring.js          # Weighted scoring algorithm
│   │   │   └── weights.js          # Preference weight presets
│   │   ├── models/
│   │   │   ├── user.model.js
│   │   │   ├── rideSearch.model.js
│   │   │   └── rideResult.model.js
│   │   ├── middlewares/
│   │   │   ├── errorHandler.js
│   │   │   ├── asyncHandler.js
│   │   │   └── validateRequest.js
│   │   ├── utils/
│   │   ├── app.js                  # Express app setup
│   │   └── server.js               # Entry point
│   ├── .env.example
│   └── package.json
│
├── ml-service/                    # FastAPI fare/ETA prediction
│   ├── app/
│   │   ├── main.py
│   │   ├── model.py
│   │   └── schemas.py
│   ├── training/
│   │   ├── generate_dataset.py
│   │   ├── train_model.py
│   │   └── data/
│   ├── models/
│   ├── requirements.txt
│   └── README.md
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── docs/
│   ├── how-it-works.md             # end-to-end flow, ML service, training dataset
│   ├── project-overview.md         # architecture, fares, env vars
│   ├── api-contract.md             # request/response shapes for every endpoint
│   ├── home.png
│   ├── comparison.png
│   └── recommendation.png
│
├── README.md
└── .gitignore
```

---

# ⚙️ Installation

## 1. Clone the Repository

```bash
git clone https://github.com/yourusername/RideWise.git

cd RideWise
```

---

## 2. Frontend Setup

```bash
cd client

npm install

npm run dev
```

Frontend runs at

```
http://localhost:5173
```

---

## 3. Backend Setup

```bash
cd server

npm install
```

Create a `.env` file in `server/` (see `.env.example`) with your PostgreSQL credentials:

```
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/ridewise
ML_SERVICE_URL=http://localhost:8000
ML_TIMEOUT_MS=3000
```

Run the Express server

```bash
npm run dev
```

(or `npm start` for production)

Backend runs at

```
http://localhost:5000
```

---

## 4. ML Service Setup

```bash
cd ml-service
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
python training/generate_dataset.py
python training/train_model.py
uvicorn app.main:app --reload --port 8000
```

ML service runs at `http://localhost:8000`. If it is down, the backend falls back to mock provider fare/ETA and search still succeeds.

See [`ml-service/README.md`](ml-service/README.md) for the `/predict` contract.

**Existing local DBs:** after pulling schema changes, either re-run `database/schema.sql` on a fresh DB or apply additives:

```bash
cd server && node src/scripts/migrateRideWiseV2.js
```

---

## 5. PostgreSQL Setup

Create database

```sql
CREATE DATABASE ridewise;
```

Update database credentials inside

```
server/.env
```

Run the schema

```bash
psql -U username -d ridewise -f database/schema.sql
```

Optionally seed sample data

```bash
psql -U username -d ridewise -f database/seed.sql
```

---

# 🚀 How It Works

1. User enters pickup location.
2. User enters destination.
3. User selects a preference:
- Cheapest
- Fastest
- Balanced
- Best Value
4. Backend fetches ride information from providers (mock base fare/ETA).
5. Geolocation heuristics derive zones + distance; ML service predicts fare/ETA per ride.
6. Recommendation engine scores rides using predicted fare/ETA (falls back to mock if ML is down).
7. Best ride is recommended with a template explanation.
8. User can view complete comparison and history.

---

# 🧠 Recommendation Algorithm

Each ride receives a weighted score.

```
Score =
(w₁ × Fare Score)
+
(w₂ × ETA Score)
+
(w₃ × Availability Score)
+
(w₄ × Rating Score)
```

Where

- **w₁** → Fare Weight
- **w₂** → ETA Weight
- **w₃** → Availability Weight
- **w₄** → Rating Weight

Different user preferences use different weights.

Example

### Cheapest

```
Fare         60%
ETA          20%
Rating       10%
Availability 10%
```

### Fastest

```
ETA          60%
Fare         20%
Rating       10%
Availability 10%
```

### Balanced

```
Fare         35%
ETA          35%
Rating       15%
Availability 15%
```

### Best Value

```
Fare         45%
ETA          45%
Rating        5%
Availability  5%
```

The ride with the highest score is recommended.

---

# 📊 Example

| Provider | Fare | ETA | Rating |
|-----------|------|-----|--------|
| Uber | ₹220 | 3 min | 4.8 |
| Ola | ₹180 | 10 min | 4.5 |
| Rapido | ₹195 | 5 min | 4.7 |

### Recommendation

**Rapido**

Reason:

- Only ₹15 more than the cheapest option
- Saves 5 minutes compared to Ola
- High provider rating

---

# 💾 Database Tables

## Users

```
id
name
email
password
created_at
```

---

## Ride Searches

```
id
user_id
pickup
destination
preference
created_at
```

---

## Ride Results

```
id
search_id
provider
fare                 # mock/base fare from provider
eta                  # mock/base ETA from provider
rating
availability
vehicle_type
recommendation_score
predicted_fare       # ML prediction (nullable)
predicted_eta        # ML prediction (nullable)
created_at
```

API responses expose predicted values as user-facing `fare` / `eta` when present, and also return additive `predicted_fare` / `predicted_eta`.

---

## Historical Rides (training reference only)

```
id
provider
pickup_zone
drop_zone
distance_km
hour_of_day
day_of_week
actual_fare
actual_eta
created_at
```

Not queried by the live Express app. Synthetic training data is generated under `ml-service/training/`.

---

# 📡 API Endpoints

## Search Rides

```
POST /api/rides/search
```

Request

```json
{
  "pickup": "Anna Nagar",
  "destination": "T Nagar",
  "preference": "balanced"
}
```

Response (additive route fields for the Leaflet map — Chennai / Tamil Nadu heuristic zones)

```json
{
  "data": {
    "search_id": 1,
    "pickup": "Anna Nagar",
    "destination": "T Nagar",
    "preference": "balanced",
    "pickup_zone": "anna_nagar",
    "drop_zone": "t_nagar",
    "distance_km": 5.4,
    "pickup_coords": { "lat": 13.085, "lng": 80.2101 },
    "destination_coords": { "lat": 13.0418, "lng": 80.2341 },
    "rides": [],
    "recommendation": null
  }
}
```

Geolocation is Chennai-metro only (Anna Nagar, T Nagar, Adyar, Velachery, OMR, Airport, Egmore, Porur, Tambaram). Unmatched text uses the Chennai-center `default` zone.

---

## Ride History

```
GET /api/history
```

---

## Providers

```
GET /api/providers
```

---

## Recommendation Details

```
GET /api/recommendation/:id
```

Same additive route fields as search: `pickup_zone`, `drop_zone`, `distance_km`, `pickup_coords`, `destination_coords`.

---


# 🎯 Functional Requirements

- Enter pickup location
- Enter destination
- Retrieve rides from multiple providers
- Compare fares
- Compare ETA
- Rank rides
- Recommend the best ride
- Explain recommendation
- Store search history

---

# 📈 Future Enhancements

- LLM-generated recommendation explanations (Claude)
- Live Uber / Ola / Rapido APIs
- Personalized recommendations
- Booking and payments
- CI/CD and deployment automation

- Live integration with Uber API
- Live integration with Ola API
- Live integration with Rapido API
- Dynamic surge pricing prediction
- Machine Learning recommendation model
- Personalized recommendations
- Driver tracking
- Ride booking
- Online payments
- Price prediction
- Push notifications
- Ride demand forecasting

---

# 📖 Learning Objectives

This project demonstrates concepts including:

- Full Stack Development
- REST APIs
- React State Management
- Express (Node.js) Backend Development
- PostgreSQL
- Recommendation Systems
- Weighted Scoring Algorithms
- API Integration
- Geolocation Services
- Map Visualization
- Clean Architecture

---

# 👨‍💻 Author

**Akash B**

Built as a final-year academic project to explore intelligent recommendation systems and full-stack web development.

---

# 📄 License

This project is intended for educational purposes.

Feel free to modify and extend it for learning.
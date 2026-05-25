# 🧠 Fatigue Risk Narrative Summariser

A full-stack AI-powered web application that analyzes fatigue reports, predicts risk levels (Low / Medium / High), and generates human-readable summaries with recommendations.

---

## 📁 Folder Structure

```
fatigue-risk-summariser/
├── backend/
│   ├── main.py               # FastAPI app entry point
│   ├── config.py             # Environment configuration
│   ├── database.py           # MongoDB connection
│   ├── requirements.txt      # Python dependencies
│   ├── Dockerfile
│   ├── models/
│   │   └── schemas.py        # Pydantic request/response models
│   ├── routes/
│   │   ├── auth.py           # /api/auth — signup & login
│   │   ├── predict.py        # /api/predict-risk, /api/analyze, /api/summarize
│   │   ├── reports.py        # /api/reports — CRUD
│   │   └── dashboard.py      # /api/dashboard/metrics
│   ├── services/
│   │   ├── auth_service.py   # JWT + bcrypt
│   │   ├── nlp_service.py    # Text preprocessing + summarization
│   │   └── ml_service.py     # Feature engineering + risk prediction
│   └── ml/
│       └── train_model.py    # Model training script (LR + RF + GB)
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── context/
│       │   └── AuthContext.jsx   # Auth state + JWT storage
│       ├── utils/
│       │   ├── api.js            # Axios instance with interceptors
│       │   └── helpers.js        # Color/format utilities
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── RiskBadge.jsx
│       │   ├── StatCard.jsx
│       │   ├── ResultCard.jsx
│       │   └── LoadingSpinner.jsx
│       └── pages/
│           ├── LoginPage.jsx
│           ├── SignupPage.jsx
│           ├── DashboardPage.jsx
│           ├── AnalyzePage.jsx
│           └── HistoryPage.jsx
├── data/
│   └── fatigue_dataset.csv   # 500-row sample dataset
├── docker-compose.yml
└── README.md
```

---

## 🚀 Running Locally

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- MongoDB (optional — app runs with in-memory demo data without it)

---

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure env
cp .env.example .env
# Edit .env if needed (MongoDB URL, SECRET_KEY)

# (Optional) Train ML model
python ml/train_model.py

# Start server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy env
cp .env.example .env

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

### 3. Demo Login

```
Email:    demo@example.com
Password: password123
```

---

## 🐳 Docker (Full Stack)

```bash
# From project root
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:8000
- MongoDB:  localhost:27017

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/predict-risk` | Full fatigue analysis |
| POST | `/api/analyze` | Text-only NLP analysis |
| POST | `/api/summarize` | Standalone summarization |
| GET | `/api/reports/` | List all reports |
| GET | `/api/reports/{id}` | Get single report |
| DELETE | `/api/reports/{id}` | Delete report |
| GET | `/api/dashboard/metrics` | Dashboard statistics |

---

## 🤖 ML Models

### Training
Run `python ml/train_model.py` to train three models on synthetic data:
- **Logistic Regression** (baseline)
- **Random Forest** (primary)
- **Gradient Boosting** (advanced)

Best model is auto-saved to `ml/model.pkl` and used automatically by the backend.

### Features Used
1. Sleep duration (hours)
2. Work hours
3. Stress level (1-10)
4. Shift type (day/night/rotating/extended)
5. Sleep deficit (hours below 8h)
6. Work excess (hours above 8h)
7. Sleep/work ratio
8. Narrative fatigue score (NLP keyword count)
9. Night shift binary flag

### Fallback
If no trained model file is found, the system uses a deterministic rule-based predictor with the same features — no sklearn required at runtime.

---

## 🧪 Evaluation Metrics

Run training script to see:
- Accuracy, Precision, Recall, F1-score per class
- Cross-validation scores (5-fold)
- Confusion matrix
- Comparison across all three models

---

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Push to GitHub, connect repo to Vercel
# Set VITE_API_URL to your backend URL
```

### Backend → Render / Railway
```bash
# Set environment variables:
# SECRET_KEY, MONGODB_URL
# Start command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Recharts |
| Backend | FastAPI, Python 3.11 |
| Database | MongoDB (Motor async driver) |
| Auth | JWT (PyJWT) + bcrypt (passlib) |
| ML | Scikit-learn (LR, RF, GB) |
| NLP | Rule-based preprocessing + keyword extraction |
| Charts | Recharts (LineChart, PieChart, BarChart) |
| Deployment | Docker / Vercel / Render |

---

## 📊 Sample Dataset

`data/fatigue_dataset.csv` — 500 synthetic employee fatigue reports with:
- Employee ID, work hours, sleep duration, shift type, stress level
- Environmental conditions, narrative text, date
- Pre-labeled risk level (Low / Medium / High)

Use this to train and evaluate the ML model.

---

*Built for academic final-year project submission — professional, real-time capable, production-ready.*

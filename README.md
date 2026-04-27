# MetroMind: AI-Driven Train Induction & Dispatch System

MetroMind is a full-stack intelligent management system designed to simulate and optimize real-world metro dispatch operations. By integrating XGBoost regressors with a Rule-Based Safety Engine, it balances operational efficiency, maintenance costs, and passenger safety in real-time.

## 🧩 The Problem
Urban metro systems navigate a high-stakes environment where dispatchers must balance:
- **Mechanical Strain**: Overusing specific trainsets leads to premature wear.
- **Cost**: Energy and labor costs fluctuate based on route complexity.
- **Safety**: Human error in dispatching trains with expired fitness certificates or open maintenance cards.

## 🚀 Key Features
- **Tri-Model ML Ranking**: Uses three independent XGBoost models to evaluate routes based on Wear, Cost, and Risk.
- **Safety Override Engine**: A hard-coded logic layer that prioritizes maintenance protocols over ML suggestions.
- **Live Orchestration**: Real-time dashboard updates via WebSockets for instantaneous dispatch visibility.
- **Dynamic Disruptions**: Ability to inject track closures or failures, forcing the ML to re-route on the fly.

## 🏗️ Technical Architecture
The system is built on a decoupled, microservice-oriented architecture:

| Layer | Technology | Responsibility |
| --- | --- | --- |
| **Frontend** | React + Vite | Real-time monitoring & user interaction |
| **Backend** | Node.js / Express | API orchestration and WebSocket management |
| **ML Service** | FastAPI (Python) | High-performance model inference |
| **Database** | MongoDB | Storing train logs, maintenance cards, and route history |

## 🧠 The "Brain": Multi-Objective Scoring
Rather than a single "black box" model, MetroMind uses a weighted decision matrix:
- **Wear & Tear Model**: Predicts mechanical strain based on mileage and track curvature.
- **Cost Efficiency Model**: Estimates USD/km based on peak-hour energy consumption.
- **Operational Risk Model**: Calculates the probability of failure using historical maintenance data.

### Decision Formula:
`Score = (w1 * Wear) + (w2 * Cost) + (w3 * Risk)`

Where weights represent configurable priorities based on current department goals.

## 🛡️ Safety First (Rule-Based Engine)
Even if a route has a "Perfect" ML score, the system enforces a Safety Block if:
- `Fitness_Certificate == Expired`
- `Job_Card_Status == Open`
- `Last_Maintenance_Days > Threshold`

## 🛠️ Installation & Setup

### 1. Clone the Repo
```bash
git clone https://github.com/Nerd78/MetroMind-AI-Driven-Train-Induction-Dispatch-System.git
cd MetroMind-AI-Driven-Train-Induction-Dispatch-System
```

### 2. ML Service Setup
```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --reload
```

### 3. Backend Setup
```bash
cd backend
npm install
npm start
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
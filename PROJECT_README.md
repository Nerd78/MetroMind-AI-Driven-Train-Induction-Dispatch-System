# KMRL Metro Train Management System

A comprehensive metro train induction and planning system built according to the SIMPLIFIED_ARCHITECTURE.md specifications. This system implements rule-based train status determination, XGBoost route optimization, and proactive alert management.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   ML Service    │
│   (React)       │◄──►│   (Express)     │◄──►│   (FastAPI)     │
│                 │    │                 │    │                 │
│ • Train Status  │    │ • Rule Engine   │    │ • XGBoost       │
│ • Induction UI  │    │ • Data Sync     │    │ • Route Opt     │
│ • Alerts        │    │ • WebSocket     │    │ • Predictions   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Real-time     │    │   MongoDB       │    │   Dynamic       │
│   Updates       │    │   Database      │    │   Data Sources  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Features

### Core Features
- **Rule-based Train Status Engine**: Automatic determination of train status (Service/Standby/Maintenance) based on fitness certificates, job cards, and operational readiness
- **XGBoost Route Optimization**: ML-powered route recommendations for wear & tear reduction and cost efficiency
- **Proactive Alert System**: Real-time monitoring and alert generation for maintenance and operational issues
- **Dynamic Data Sources**: Integration with live data instead of static CSV files
- **Real-time Updates**: WebSocket connections for live data synchronization

### Frontend Components
- **Train Dashboard**: Real-time train status monitoring with rule-based indicators
- **Induction Planner**: Simple interface for train induction decisions with validation
- **Route Optimizer**: XGBoost-powered route recommendations with detailed scoring
- **Alert Center**: Comprehensive alert management with filtering and acknowledgment
- **Mobile Responsive**: Works on tablets and phones for field operations

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Radix UI** components for accessibility
- **React Query** for data fetching and caching
- **WebSocket** for real-time updates

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose for data persistence
- **WebSocket** for real-time communication
- **CORS** enabled for cross-origin requests

### ML Service
- **FastAPI** with Python
- **XGBoost** for route optimization
- **Pandas** for data processing
- **NumPy** for numerical operations
- **Pydantic** for data validation

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- MongoDB (local or cloud)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kochi-loco-main
   ```

2. **Install dependencies**
   ```bash
   # Frontend
   npm install
   
   # Backend
   cd server && npm install
   
   # ML Service
   cd ../ml-service && pip install -r requirements.txt
   ```

3. **Start all services**
   ```bash
   # Windows
   start-all.bat
   
   # Or manually start each service:
   # Terminal 1: ML Service
   cd ml-service && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   
   # Terminal 2: Backend
   cd server && npm run dev
   
   # Terminal 3: Frontend
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:4000
   - ML Service: http://localhost:8000
   - WebSocket: ws://localhost:4000/ws

## 🔧 Configuration

### Environment Variables

Create `.env` files in the respective directories:

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:4000
VITE_ML_SERVICE_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:4000/ws
```

**Backend (server/.env)**
```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/kmrl-trains
ML_SERVICE_URL=http://localhost:8000
NODE_ENV=development
```

**ML Service (ml-service/.env)**
```env
PORT=8000
DATA_PATH=./app/TargetOP_Updated.csv
```

## 📊 API Endpoints

### ML Service (Port 8000)
- `GET /health` - Service health check
- `GET /data/trains` - Get all train data with rule-based status
- `GET /alerts` - Get real-time alerts
- `POST /route-optimization/recommend` - Get XGBoost route recommendations
- `POST /train/status/update` - Update train status with validation

### Backend API (Port 4000)
- `GET /health` - API health check
- `GET /ml/*` - Proxy to ML service
- `WebSocket /ws` - Real-time updates

## 🎯 Rule-Based Status Engine

### Service Eligibility Rules
```typescript
// Hard constraints (must be met)
- fitnessStatus === 'valid'
- jobCardStatus === 'closed'  
- operationalReadiness >= 0.8

// Soft constraints (preferred)
- mileage < 30000
- lastMaintenance < 30 days
- noCriticalAlerts
```

### Alert Generation Rules
- **Fitness Expiring**: Certificate expires within 14 days
- **Maintenance Due**: Maintenance required within 7 days
- **High Mileage**: Train exceeds 35,000 km
- **Critical Issues**: Expired certificates or critical job cards

## 🤖 XGBoost Route Optimization

### Features Used
- Train mileage and maintenance interval
- Route distance and complexity
- Time of day (peak/off-peak/night)
- Weather conditions and branding priority
- Operational readiness and risk factors

### Scoring System
- **Wear & Tear Score**: 40% weight (lower is better)
- **Cost Efficiency**: 35% weight (higher is better)  
- **Operational Risk**: 25% weight (lower is better)

## 📱 Usage Guide

### 1. Train Dashboard
- View real-time train status and operational readiness
- Filter trains by status, fitness, and job card status
- Monitor alerts and performance metrics
- Access detailed train information

### 2. Induction Planner
- Select eligible trains for service induction
- Generate optimized induction plans
- Execute status changes with validation
- Track induction progress and requirements

### 3. Route Optimizer
- Get ML-powered route recommendations
- View detailed scoring and reasoning
- Compare multiple route options
- Select optimal routes for trains

### 4. Alert Center
- Monitor all system alerts in real-time
- Filter by severity, type, and status
- Acknowledge and dismiss alerts
- Track alert history and trends

## 🔄 Real-time Updates

The system uses WebSocket connections for real-time updates:
- Train status changes
- New alerts and notifications
- Route recommendation updates
- System health monitoring

## 🧪 Testing

### Run Tests
```bash
# Frontend tests
npm test

# Backend tests  
cd server && npm test

# ML service tests
cd ml-service && python -m pytest
```

### Manual Testing
1. Start all services
2. Open frontend in browser
3. Navigate through different tabs
4. Test train status changes
5. Generate route recommendations
6. Monitor alerts and real-time updates

## 🚀 Deployment

### Production Build
```bash
# Frontend
npm run build

# Backend
cd server && npm run build

# ML Service
cd ml-service && pip install -r requirements.txt
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 📈 Performance Optimization

- **Frontend**: React Query caching, lazy loading, code splitting
- **Backend**: Connection pooling, request batching, WebSocket optimization
- **ML Service**: Model caching, batch processing, async operations

## 🔒 Security Features

- CORS configuration for cross-origin requests
- Input validation and sanitization
- Error handling and logging
- Rate limiting (can be added)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Review existing issues
3. Create a new issue with detailed description
4. Contact the development team

## 🔮 Future Enhancements

- Mobile app development
- Advanced analytics dashboard
- Integration with external systems (Maximo, IoT sensors)
- Machine learning model improvements
- Advanced reporting and analytics
- Multi-language support

---

**Built with ❤️ for KMRL Metro Train Management**

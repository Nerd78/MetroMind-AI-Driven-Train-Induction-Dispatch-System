# Implementation Guide

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB 5.0+
- Docker (optional)

### 2. Installation
```bash
# Clone repository
git clone <repository-url>
cd kochi-loco

# Install dependencies
npm install
cd server && npm install
cd ../ml-service && pip install -r requirements.txt
```

### 3. Environment Setup
```bash
# Copy environment files
cp .env.example .env
cp server/.env.example server/.env
cp ml-service/.env.example ml-service/.env
```

### 4. Start Services
```bash
# Start MongoDB
mongod

# Start backend
cd server && npm run dev

# Start ML service
cd ml-service && python -m uvicorn app.main:app --reload

# Start frontend
npm run dev
```

### 5. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- ML Service: http://localhost:8000
- MongoDB: mongodb://localhost:27017

## Configuration

### Database Setup
```bash
# Connect to MongoDB
mongo

# Create database
use kmrl

# Create collections
db.createCollection("trains")
db.createCollection("jobcards")
db.createCollection("fitnesscertificates")
```

### ML Model Training
```bash
# Train route optimization model
cd ml-service
python -c "from app.route_optimizer import route_optimizer; route_optimizer.train_models()"
```

## API Usage

### Get All Trains
```bash
curl http://localhost:4000/trains
```

### Get Train Status
```bash
curl http://localhost:4000/trains/KMRL-001/status
```

### Optimize Routes
```bash
curl -X POST http://localhost:4000/routes/optimize \
  -H "Content-Type: application/json" \
  -d '{"trainId": "KMRL-001", "availableRoutes": []}'
```

## Troubleshooting

### Common Issues
1. **Port conflicts**: Change ports in .env files
2. **Database connection**: Check MongoDB status
3. **ML service errors**: Verify Python dependencies
4. **Frontend build errors**: Clear node_modules and reinstall

### Logs
- Backend: `server/logs/`
- ML Service: Console output
- Frontend: Browser console
- Database: MongoDB logs

## Development

### Adding New Features
1. Create feature branch
2. Implement changes
3. Add tests
4. Update documentation
5. Create pull request

### Code Style
- Frontend: ESLint + Prettier
- Backend: ESLint + TypeScript
- ML Service: Black + flake8

## Deployment

### Docker
```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f
```

### Production
```bash
# Build for production
npm run build
cd server && npm run build

# Start production services
npm start
cd server && npm start
```
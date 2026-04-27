# KMRL Train Flow Logic - Integration Guide

## Overview

This document describes the complete integration between the backend server and frontend for the KMRL Train Flow Logic system. The system now processes real train data from the `TargetOP_Updated.csv` file and provides AI-powered recommendations for train induction through a distributed data architecture.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │  Backend Server │
│   (React/Vite)  │◄──►│   (Node.js)     │
│   Port: 5173    │    │   Port: 4000    │
└─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │  CSV Data File  │
                       │ TargetOP_Updated│
                       │     .csv        │
                       └─────────────────┘
```

## Data Flow

1. **CSV Data Ingestion**: Backend server loads `TargetOP_Updated.csv` on startup
2. **Data Processing**: Real-time calculation of operational readiness scores
3. **API Endpoints**: RESTful APIs expose processed data and recommendations
4. **Frontend Integration**: React components consume APIs and display real-time data

## Key Features

### Backend Data Service Enhancements

- **Real Data Processing**: Processes 5000+ train records from CSV
- **Operational Readiness Scoring**: Calculates readiness based on:
  - Fitness certificates (40% weight)
  - Job card status (30% weight)
  - Maintenance status (20% weight)
  - Mileage (10% weight)
- **AI Recommendations**: Provides induction/maintenance recommendations
- **Risk Factor Analysis**: Identifies specific issues for each train
- **Distributed Data**: CSV data is loaded and processed directly by the backend

### API Endpoints

#### Backend Server (Port 4000)
- `GET /ml/health` - Data service health and status
- `POST /ml/train` - Manually trigger CSV data loading
- `GET /ml/data/trains` - Get all train data with readiness scores
- `GET /ml/data/trains/:trainId` - Get specific train data
- `GET /ml/recommendations` - Get AI-powered recommendations
- `POST /ml/predict` - Enhanced prediction with real data

### Frontend Enhancements

- **Real-time Data**: Displays actual train data from CSV
- **Data Service Status**: Shows data loading status and record count
- **Data Loading Controls**: Manual data loading trigger
- **Enhanced Recommendations**: AI-powered induction recommendations
- **Fallback Support**: Graceful degradation when data service unavailable

## Quick Start

### Option 1: Simple Startup (Recommended)
```bash
start-simple.bat
```

### Option 2: Manual Startup

1. **Start Backend Server** (includes data processing):
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Start Frontend**:
   ```bash
   npm install
   npm run dev
   ```

### Test Integration
```bash
python test-integration.py
```

## Data Structure

### CSV File Format
The `TargetOP_Updated.csv` contains the following key fields:
- `Train_ID`: Unique train identifier (e.g., KM001, KM002)
- `Fitness Certificates`: Valid/Pending/Expired
- `Job-card Status`: Active/Inactive/Suspended
- `Branding Priorities`: High/Medium/Low
- `Maintenance_Status`: Open/Closed
- `Mileage_km`: Total mileage
- `Cleaning_Schedule`: Cleaning schedule information
- `TargetOP`: Target operational status (In Service/Maintenance/Standby)

### API Response Format

#### Train Data Response
```json
{
  "train_id": "KM001",
  "fitness_status": "Valid",
  "job_card_status": "Active",
  "branding_priority": "High",
  "maintenance_status": "Closed",
  "mileage_km": 25000,
  "cleaning_schedule": "Scheduled 2025-09-16",
  "target_op": "In Service",
  "operational_readiness": 0.85,
  "risk_factors": []
}
```

#### Recommendation Response
```json
{
  "train_id": "KM001",
  "priority": "high",
  "action": "induct",
  "confidence": 92,
  "reasoning": ["All fitness certificates valid", "High branding contract requirement"],
  "operational_readiness": 0.85
}
```

## Configuration

### Environment Variables

#### Backend Server
- `ML_SERVICE_URL`: ML service URL (default: http://localhost:8000)

#### Frontend
- `VITE_API_BASE`: Backend server URL (default: http://localhost:4000)

### Port Configuration
- **Backend Server**: 4000 (includes data processing)
- **Frontend**: 5173

## Troubleshooting

### Common Issues

1. **Backend Not Loading Data**
   - Check if `TargetOP_Updated.csv` exists in `ml-service/app/`
   - Verify file permissions
   - Check backend server logs for errors
   - Use the "Load Data" button in the frontend

2. **Frontend Not Connecting to Backend**
   - Verify backend server is running on port 4000
   - Check `VITE_API_BASE` environment variable
   - Ensure CORS is properly configured

3. **Data Not Updating**
   - Check if CSV file has been modified
   - Use the "Load Data" button to reload from CSV
   - Verify backend server has access to the CSV file

### Health Checks

- **Backend Server**: http://localhost:4000/health
- **Data Service**: http://localhost:4000/ml/health
- **Frontend**: http://localhost:5173

### Logs

- **Backend Server**: Check console output for data loading messages and API request logs
- **Frontend**: Check browser developer tools for network requests

## Development

### Adding New Features

1. **Backend Server**: Add new routes in `server/src/routes/ml.ts` and controllers in `server/src/services/mlController.ts`
2. **Frontend**: Add new API calls in `src/lib/api.ts`

### Data Updates

To update the train data:
1. Replace `TargetOP_Updated.csv` in `ml-service/app/`
2. Restart backend server or call `/ml/train` endpoint
3. Refresh frontend to see updated data

## Performance Considerations

- **Data Loading**: CSV is loaded once on startup (5000+ records)
- **Caching**: Backend server keeps data in memory for fast access
- **Fallback**: Frontend gracefully handles data service unavailability
- **Real-time Updates**: Frontend refreshes data every 15-60 seconds

## Security Notes

- Services run on localhost by default
- No authentication implemented (development mode)
- CSV data is not validated (assumes trusted input)
- Consider adding authentication for production deployment

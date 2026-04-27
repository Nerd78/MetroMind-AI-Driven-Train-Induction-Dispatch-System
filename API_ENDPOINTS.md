# Enhanced Train Flow Logic API Endpoints

This document describes the enhanced API endpoints that efficiently work with the TargetOP_Updated.csv file and provide precise updates for the frontend.

## Overview

The API has been enhanced with advanced filtering, pagination, caching, bulk operations, and real-time updates to efficiently handle the large CSV dataset (5000+ records) and provide precise data synchronization with the frontend.

## Core Endpoints

### 1. Data Retrieval with Advanced Filtering

**GET** `/ml/data/trains`

Retrieves train data with comprehensive filtering, sorting, and pagination capabilities.

#### Query Parameters:
- `search` (string): Search across train ID, trip ID, stop ID, and status fields
- `status` (string): Filter by operational status (`operational`, `maintenance`, `standby`, `critical`)
- `fitnessStatus` (string): Filter by fitness certificate status (`valid`, `pending`, `expired`)
- `jobCardStatus` (string): Filter by job card status (`active`, `inactive`, `suspended`)
- `brandingPriority` (string): Filter by branding priority (`high`, `medium`, `low`)
- `minMileage` (number): Minimum mileage filter
- `maxMileage` (number): Maximum mileage filter
- `minReadiness` (number): Minimum operational readiness (0-1)
- `maxReadiness` (number): Maximum operational readiness (0-1)
- `page` (number): Page number for pagination (default: 1)
- `limit` (number): Records per page (default: 50)
- `sortBy` (string): Field to sort by (default: `train_id`)
- `sortOrder` (string): Sort order (`asc` or `desc`, default: `asc`)

#### Response:
```json
{
  "data": [
    {
      "train_id": "KM001",
      "trip_id": "WE_1",
      "stop_sequence": 1,
      "stop_id": "TPHT",
      "arrival_time": "22:50:19",
      "departure_time": "22:52:41",
      "stop_lat": 9.95078,
      "stop_lon": 76.35183,
      "fitness_status": "Pending",
      "job_card_status": "Inactive",
      "branding_priority": "Low",
      "maintenance_status": "Closed",
      "branding_schedule": "None",
      "mileage_km": 23523,
      "cleaning_schedule": "Scheduled 2025-09-16",
      "target_op": "Standby",
      "operational_readiness": 0.45,
      "risk_factors": ["Fitness certificate pending", "Job card inactive"],
      "recommendation": "standby",
      "priority": "medium",
      "confidence": 75
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 5003,
    "totalPages": 101,
    "hasNext": true,
    "hasPrev": false
  },
  "total": 5003,
  "cached": false
}
```

### 2. Individual Train Data

**GET** `/ml/data/trains/:trainId`

Retrieves detailed information for a specific train.

#### Response:
```json
{
  "train_id": "KM001",
  "fitness_status": "Pending",
  "job_card_status": "Inactive",
  "branding_priority": "Low",
  "maintenance_status": "Closed",
  "mileage_km": 23523,
  "cleaning_schedule": "Scheduled 2025-09-16",
  "target_op": "Standby",
  "operational_readiness": 0.45,
  "risk_factors": ["Fitness certificate pending", "Job card inactive"],
  "recommendation": "standby",
  "priority": "medium"
}
```

### 3. Bulk Updates

**POST** `/ml/data/trains/bulk-update`

Efficiently updates multiple train records in a single operation.

#### Request Body:
```json
{
  "updates": [
    {
      "trainId": "KM001",
      "fields": {
        "Fitness Certificates": "Valid",
        "Job-card Status": "Active"
      }
    },
    {
      "trainId": "KM002",
      "fields": {
        "Maintenance_Status": "Closed",
        "TargetOP": "In Service"
      }
    }
  ]
}
```

#### Response:
```json
{
  "success": true,
  "updated_count": 2,
  "total_updates": 2,
  "results": [
    {
      "trainId": "KM001",
      "success": true,
      "operational_readiness": 0.85,
      "risk_factors": [],
      "recommendation": "induct",
      "priority": "high"
    },
    {
      "trainId": "KM002",
      "success": true,
      "operational_readiness": 0.92,
      "risk_factors": [],
      "recommendation": "induct",
      "priority": "high"
    }
  ]
}
```

### 4. Data Statistics

**GET** `/ml/data/statistics`

Provides comprehensive statistics about the train fleet.

#### Response:
```json
{
  "total_trains": 5003,
  "operational_trains": 1205,
  "maintenance_trains": 856,
  "standby_trains": 2942,
  "fitness_status": {
    "valid": 3200,
    "pending": 1200,
    "expired": 603
  },
  "job_card_status": {
    "active": 2800,
    "inactive": 1500,
    "suspended": 703
  },
  "branding_priority": {
    "high": 800,
    "medium": 2200,
    "low": 2003
  },
  "mileage_stats": {
    "min": 15000,
    "max": 65000,
    "avg": 35000
  },
  "readiness_stats": {
    "min": 0.1,
    "max": 1.0,
    "avg": 0.65
  }
}
```

### 5. Real-time Updates

**GET** `/ml/data/real-time-updates`

Checks for data updates since the last synchronization.

#### Query Parameters:
- `lastUpdate` (string): ISO timestamp of last update check

#### Response:
```json
{
  "has_updates": true,
  "last_update": "2024-01-15T10:30:00.000Z",
  "summary": {
    "total_trains": 5003,
    "critical_trains": 12,
    "operational_trains": 1205
  },
  "critical_trains": [
    {
      "train_id": "KM045",
      "fitness_status": "Expired",
      "operational_readiness": 0.15,
      "risk_factors": ["Fitness certificate expired", "Open maintenance issues"]
    }
  ]
}
```

### 6. AI Recommendations

**GET** `/ml/recommendations`

Retrieves AI-powered induction recommendations based on operational readiness analysis.

#### Response:
```json
{
  "recommendations": [
    {
      "train_id": "KM001",
      "priority": "high",
      "action": "induct",
      "confidence": 95,
      "reasoning": ["All fitness certificates valid", "High branding contract requirement"],
      "operational_readiness": 0.92,
      "fitness_status": "Valid",
      "job_card_status": "Active",
      "maintenance_status": "Closed",
      "mileage_km": 25000,
      "branding_priority": "High"
    }
  ]
}
```

### 7. Health Check

**GET** `/ml/health`

Provides system health and performance metrics.

#### Response:
```json
{
  "status": "ok",
  "data_loaded": true,
  "records_loaded": 5003,
  "last_update": "2024-01-15T10:30:00.000Z",
  "cache_size": 15,
  "memory_usage": {
    "rss": 125829120,
    "heapTotal": 83886080,
    "heapUsed": 62914560,
    "external": 1048576
  }
}
```

## Performance Features

### 1. Intelligent Caching
- Query results are cached based on filter parameters
- Cache is automatically invalidated when data is updated
- Reduces response time for repeated queries

### 2. Efficient Data Processing
- CSV data is loaded once and kept in memory
- Advanced filtering is performed in-memory for speed
- Pagination reduces data transfer for large datasets

### 3. Real-time Synchronization
- Frontend can check for updates without full data refresh
- Critical train alerts are pushed immediately
- Optimized for operational decision windows

### 4. Bulk Operations
- Multiple train updates in single API call
- Reduces network overhead and improves efficiency
- Atomic operations ensure data consistency

## Frontend Integration

The frontend has been enhanced to work seamlessly with these APIs:

1. **Smart Filtering**: Real-time search and filtering with server-side processing
2. **Pagination**: Efficient handling of large datasets
3. **Real-time Updates**: Automatic data synchronization
4. **Statistics Display**: Live fleet statistics and health metrics
5. **Bulk Operations**: Efficient batch updates for multiple trains

## Usage Examples

### Frontend API Calls

```typescript
// Get filtered train data
const trainData = await getTrainData({
  search: "KM001",
  status: "operational",
  page: 1,
  limit: 20,
  sortBy: "operational_readiness",
  sortOrder: "desc"
});

// Bulk update trains
const result = await bulkUpdateTrains([
  {
    trainId: "KM001",
    fields: { "Fitness Certificates": "Valid" }
  }
]);

// Check for real-time updates
const updates = await getRealTimeUpdates(lastUpdateTime);
```

This enhanced API provides efficient, precise, and real-time data synchronization between the CSV data source and the frontend, enabling optimal train flow management operations.


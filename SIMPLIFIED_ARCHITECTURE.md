# Simplified Metro Train Induction & Planning System

## 🎯 **Core Requirements**
1. **Rule-based constraints** for train status determination (Service/Standby/Maintenance)
2. **XGBoost routing optimization** for wear & tear reduction and cost efficiency
3. **Proactive alert system** for maintenance and operational issues
4. **Dynamic data sources** instead of static CSV files
5. **Simplified frontend** focused on induction planning

## 🏗️ **Simplified Architecture**

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   ML Service    │
│   (React)       │◄──►│   (Express)     │◄──►│   (FastAPI)     │
│                 │    │                 │    │                 │
│ • Train Status  │    │ • Rule Engine   │    │ • XGBoost       │
│ • Induction UI  │    │ • Data Sync     │    │ • Route Opt     │
│ • Alerts        │    │ • Alerts        │    │ • Predictions   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Real-time     │    │   MongoDB       │    │   Dynamic       │
│   Updates       │    │   Database      │    │   Data Sources  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📊 **Unified Data Model**

### Train Status (Rule-based)
```typescript
enum TrainStatus {
  SERVICE = 'service',      // Ready for passenger service
  STANDBY = 'standby',      // Available but not in service
  MAINTENANCE = 'maintenance' // Under maintenance
}

enum FitnessStatus {
  VALID = 'valid',          // All certificates valid
  EXPIRING = 'expiring',    // Certificates expiring soon
  EXPIRED = 'expired'       // Certificates expired
}

enum JobCardStatus {
  CLOSED = 'closed',        // No open job cards
  OPEN = 'open',           // Has open job cards
  CRITICAL = 'critical'     // Has critical job cards
}
```

### Core Train Interface
```typescript
interface Train {
  id: string;
  trainsetNumber: string;
  status: TrainStatus;
  fitnessStatus: FitnessStatus;
  jobCardStatus: JobCardStatus;
  mileage: number;
  lastMaintenance: Date;
  nextMaintenance: Date;
  operationalReadiness: number; // 0-1 score
  routeEfficiency: number;      // XGBoost prediction
  alerts: Alert[];
}
```

## 🔧 **Rule-Based Status Engine**

### Service Eligibility Rules
```typescript
const SERVICE_RULES = {
  // Hard constraints (must be met)
  HARD_CONSTRAINTS: [
    'fitnessStatus === VALID',
    'jobCardStatus === CLOSED',
    'operationalReadiness >= 0.8'
  ],
  
  // Soft constraints (preferred)
  SOFT_CONSTRAINTS: [
    'mileage < 30000',           // Prefer lower mileage
    'lastMaintenance < 30 days', // Recent maintenance
    'noCriticalAlerts'           // No critical issues
  ]
};

const STANDBY_RULES = {
  HARD_CONSTRAINTS: [
    'fitnessStatus !== EXPIRED',
    'jobCardStatus !== CRITICAL',
    'operationalReadiness >= 0.5'
  ]
};

const MAINTENANCE_RULES = {
  HARD_CONSTRAINTS: [
    'fitnessStatus === EXPIRED || jobCardStatus === CRITICAL || operationalReadiness < 0.5'
  ]
};
```

## 🤖 **XGBoost Route Optimization**

### Features for Route Efficiency
```python
ROUTE_FEATURES = [
    'train_mileage',           # Current mileage
    'route_distance',          # Route length
    'route_complexity',        # Number of stops
    'time_of_day',            # Peak/off-peak
    'weather_conditions',      # Weather impact
    'maintenance_interval',    # Days since last maintenance
    'branding_priority',       # High-value routes
    'cleaning_schedule'        # Cleaning requirements
]

TARGET_VARIABLES = [
    'wear_tear_score',        # Predicted wear & tear (0-1)
    'cost_efficiency',        # Cost per km (0-1)
    'operational_risk'        # Risk of breakdown (0-1)
]
```

### Route Recommendation Engine
```python
class RouteOptimizer:
    def __init__(self):
        self.model = XGBRegressor()
        self.feature_importance = {}
    
    def recommend_routes(self, train_id: str, available_routes: List[Route]) -> List[RouteRecommendation]:
        # Get train features
        train_features = self.get_train_features(train_id)
        
        # Predict efficiency for each route
        recommendations = []
        for route in available_routes:
            route_features = self.get_route_features(route)
            combined_features = train_features + route_features
            
            # Predict wear & tear, cost efficiency, risk
            predictions = self.model.predict([combined_features])
            
            recommendations.append(RouteRecommendation(
                route=route,
                wear_tear_score=predictions[0],
                cost_efficiency=predictions[1],
                operational_risk=predictions[2],
                overall_score=self.calculate_overall_score(predictions)
            ))
        
        return sorted(recommendations, key=lambda x: x.overall_score, reverse=True)
```

## 🚨 **Proactive Alert System**

### Alert Types
```typescript
enum AlertType {
  MAINTENANCE_DUE = 'maintenance_due',
  FITNESS_EXPIRING = 'fitness_expiring',
  HIGH_MILEAGE = 'high_mileage',
  CRITICAL_ISSUE = 'critical_issue',
  ROUTE_INEFFICIENT = 'route_inefficient'
}

interface Alert {
  id: string;
  trainId: string;
  type: AlertType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  dueDate: Date;
  acknowledged: boolean;
  autoGenerated: boolean;
}
```

### Alert Generation Rules
```typescript
const ALERT_RULES = {
  MAINTENANCE_DUE: {
    condition: 'daysUntilMaintenance <= 7',
    severity: 'medium',
    message: 'Maintenance due in {days} days'
  },
  
  FITNESS_EXPIRING: {
    condition: 'daysUntilFitnessExpiry <= 14',
    severity: 'high',
    message: 'Fitness certificate expires in {days} days'
  },
  
  HIGH_MILEAGE: {
    condition: 'mileage > 35000',
    severity: 'low',
    message: 'High mileage train - consider route rotation'
  },
  
  CRITICAL_ISSUE: {
    condition: 'jobCardStatus === CRITICAL || fitnessStatus === EXPIRED',
    severity: 'critical',
    message: 'Critical issue - immediate attention required'
  }
};
```

## 📱 **Simplified Frontend**

### Core Components
1. **Train Dashboard**: Real-time train status with rule-based indicators
2. **Induction Planner**: Simple interface for train induction decisions
3. **Route Optimizer**: XGBoost-powered route recommendations
4. **Alert Center**: Proactive maintenance and operational alerts
5. **Maintenance Scheduler**: Maintenance planning and tracking

### Key Features
- **Real-time Updates**: WebSocket connections for live data
- **Rule-based Indicators**: Clear visual indicators for train status
- **One-click Actions**: Simple induction/maintenance actions
- **Mobile Responsive**: Works on tablets and phones
- **Offline Support**: Basic functionality when offline

## 🔄 **Dynamic Data Flow**

### Data Sources
1. **Real-time APIs**: Live train status, maintenance updates
2. **Database**: MongoDB for persistent data
3. **External Systems**: Maximo, IoT sensors, weather data
4. **User Input**: Manual updates, maintenance logs

### Data Synchronization
```typescript
class DataSyncService {
  async syncTrainData(): Promise<void> {
    // Sync from multiple sources
    const [apiData, dbData, externalData] = await Promise.all([
      this.fetchFromAPI(),
      this.fetchFromDatabase(),
      this.fetchFromExternalSystems()
    ]);
    
    // Merge and validate data
    const mergedData = this.mergeData(apiData, dbData, externalData);
    
    // Update database
    await this.updateDatabase(mergedData);
    
    // Trigger real-time updates
    this.broadcastUpdate(mergedData);
  }
}
```

## 🚀 **Implementation Plan**

### Phase 1: Core System (Week 1-2)
- [ ] Implement rule-based status engine
- [ ] Create unified data model
- [ ] Set up dynamic data sources
- [ ] Build basic frontend

### Phase 2: ML Integration (Week 3-4)
- [ ] Implement XGBoost route optimizer
- [ ] Create route recommendation engine
- [ ] Add wear & tear prediction
- [ ] Integrate cost efficiency models

### Phase 3: Alert System (Week 5-6)
- [ ] Build proactive alert engine
- [ ] Implement notification system
- [ ] Add maintenance scheduling
- [ ] Create alert management UI

### Phase 4: Optimization (Week 7-8)
- [ ] Performance optimization
- [ ] Real-time data synchronization
- [ ] Mobile responsiveness
- [ ] Testing and deployment

## 📈 **Expected Benefits**

1. **Simplified Operations**: Clear rule-based decisions
2. **Cost Reduction**: Optimized route assignments
3. **Reduced Downtime**: Proactive maintenance alerts
4. **Better Efficiency**: XGBoost-powered recommendations
5. **Real-time Visibility**: Dynamic data updates
6. **Mobile Access**: Tablet/phone support for field operations

This simplified architecture removes the complexity of the current system while providing all the essential functionality for metro train induction and planning.


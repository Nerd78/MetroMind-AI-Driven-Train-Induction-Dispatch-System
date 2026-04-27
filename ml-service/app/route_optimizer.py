"""
XGBoost Route Optimization Engine
Optimizes train-route assignments for wear & tear reduction and cost efficiency
"""

import pandas as pd
import numpy as np
from xgboost import XGBRegressor
from typing import List, Dict, Any, Tuple
from dataclasses import dataclass
from datetime import datetime, timedelta
import joblib
import os

@dataclass
class Route:
    id: str
    name: str
    distance: float  # km
    complexity: int  # number of stops
    time_of_day: str  # 'peak', 'off-peak', 'night'
    weather_impact: float  # 0-1 scale
    branding_priority: str  # 'high', 'medium', 'low'
    cleaning_required: bool
    estimated_duration: int  # minutes

@dataclass
class TrainFeatures:
    train_id: str
    mileage: float
    maintenance_interval: int  # days since last maintenance
    fitness_status: str
    job_card_status: str
    operational_readiness: float
    last_breakdown_days: int
    average_speed: float
    total_operating_hours: float

@dataclass
class RouteRecommendation:
    route: Route
    wear_tear_score: float  # 0-1, lower is better
    cost_efficiency: float  # 0-1, higher is better
    operational_risk: float  # 0-1, lower is better
    overall_score: float  # 0-1, higher is better
    reasoning: List[str]

class RouteOptimizer:
    """
    XGBoost-based route optimization engine
    """
    
    def __init__(self):
        self.wear_tear_model = None
        self.cost_efficiency_model = None
        self.operational_risk_model = None
        self.feature_importance = {}
        self.is_trained = False
        
    def train_models(self, historical_data: pd.DataFrame):
        """
        Train XGBoost models on historical route performance data
        
        Expected columns in historical_data:
        - train_mileage, route_distance, route_complexity, time_of_day
        - weather_impact, maintenance_interval, fitness_status, job_card_status
        - operational_readiness, last_breakdown_days, average_speed
        - wear_tear_score, cost_efficiency, operational_risk
        """
        try:
            # Prepare features
            feature_columns = [
                'train_mileage', 'route_distance', 'route_complexity',
                'time_of_day_encoded', 'weather_impact', 'maintenance_interval',
                'fitness_status_encoded', 'job_card_status_encoded',
                'operational_readiness', 'last_breakdown_days', 'average_speed'
            ]
            
            # Encode categorical variables
            df = historical_data.copy()
            df['time_of_day_encoded'] = df['time_of_day'].map({'peak': 2, 'off-peak': 1, 'night': 0})
            df['fitness_status_encoded'] = df['fitness_status'].map({'valid': 2, 'expiring': 1, 'expired': 0})
            df['job_card_status_encoded'] = df['job_card_status'].map({'closed': 2, 'open': 1, 'critical': 0})
            
            X = df[feature_columns]
            
            # Train wear & tear model
            self.wear_tear_model = XGBRegressor(
                n_estimators=100,
                max_depth=6,
                learning_rate=0.1,
                random_state=42
            )
            self.wear_tear_model.fit(X, df['wear_tear_score'])
            
            # Train cost efficiency model
            self.cost_efficiency_model = XGBRegressor(
                n_estimators=100,
                max_depth=6,
                learning_rate=0.1,
                random_state=42
            )
            self.cost_efficiency_model.fit(X, df['cost_efficiency'])
            
            # Train operational risk model
            self.operational_risk_model = XGBRegressor(
                n_estimators=100,
                max_depth=6,
                learning_rate=0.1,
                random_state=42
            )
            self.operational_risk_model.fit(X, df['operational_risk'])
            
            # Store feature importance
            self.feature_importance = {
                'wear_tear': {k: float(v) for k, v in zip(feature_columns, self.wear_tear_model.feature_importances_)},
                'cost_efficiency': {k: float(v) for k, v in zip(feature_columns, self.cost_efficiency_model.feature_importances_)},
                'operational_risk': {k: float(v) for k, v in zip(feature_columns, self.operational_risk_model.feature_importances_)}
            }
            
            self.is_trained = True
            
            # Save models
            self.save_models()
            
            return True
            
        except Exception as e:
            print(f"Error training models: {e}")
            return False
    
    def recommend_routes(self, train: TrainFeatures, available_routes: List[Route]) -> List[RouteRecommendation]:
        """
        Recommend best routes for a train based on XGBoost predictions
        """
        if not self.is_trained:
            return self._fallback_recommendations(train, available_routes)
        
        recommendations = []
        
        for route in available_routes:
            # Prepare features for prediction
            features = self._prepare_features(train, route)
            
            # Make predictions
            wear_tear_score = self.wear_tear_model.predict([features])[0]
            cost_efficiency = self.cost_efficiency_model.predict([features])[0]
            operational_risk = self.operational_risk_model.predict([features])[0]
            
            # Calculate overall score (weighted combination)
            overall_score = self._calculate_overall_score(
                wear_tear_score, cost_efficiency, operational_risk
            )
            
            # Generate reasoning
            reasoning = self._generate_reasoning(
                train, route, wear_tear_score, cost_efficiency, operational_risk
            )
            
            recommendations.append(RouteRecommendation(
                route=route,
                wear_tear_score=float(wear_tear_score),
                cost_efficiency=float(cost_efficiency),
                operational_risk=float(operational_risk),
                overall_score=float(overall_score),
                reasoning=reasoning
            ))
        
        # Sort by overall score (descending)
        recommendations.sort(key=lambda x: x.overall_score, reverse=True)
        
        return recommendations
    
    def _prepare_features(self, train: TrainFeatures, route: Route) -> List[float]:
        """Prepare feature vector for prediction"""
        # Encode categorical variables
        time_of_day_encoded = {'peak': 2, 'off-peak': 1, 'night': 0}.get(route.time_of_day, 1)
        fitness_status_encoded = {'valid': 2, 'expiring': 1, 'expired': 0}.get(train.fitness_status, 0)
        job_card_status_encoded = {'closed': 2, 'open': 1, 'critical': 0}.get(train.job_card_status, 0)
        
        return [
            train.mileage,
            route.distance,
            route.complexity,
            time_of_day_encoded,
            route.weather_impact,
            train.maintenance_interval,
            fitness_status_encoded,
            job_card_status_encoded,
            train.operational_readiness,
            train.last_breakdown_days,
            train.average_speed
        ]
    
    def _calculate_overall_score(self, wear_tear: float, cost_efficiency: float, operational_risk: float) -> float:
        """
        Calculate overall score with weights:
        - Wear & tear: 40% (lower is better, so invert)
        - Cost efficiency: 35% (higher is better)
        - Operational risk: 25% (lower is better, so invert)
        """
        wear_tear_score = 1.0 - wear_tear  # Invert so lower wear & tear = higher score
        risk_score = 1.0 - operational_risk  # Invert so lower risk = higher score
        
        overall_score = (
            wear_tear_score * 0.4 +
            cost_efficiency * 0.35 +
            risk_score * 0.25
        )
        
        return max(0.0, min(1.0, overall_score))
    
    def _generate_reasoning(self, train: TrainFeatures, route: Route, 
                          wear_tear: float, cost_efficiency: float, operational_risk: float) -> List[str]:
        """Generate human-readable reasoning for recommendations"""
        reasoning = []
        
        # Wear & tear reasoning
        if wear_tear < 0.3:
            reasoning.append("Low wear & tear expected")
        elif wear_tear > 0.7:
            reasoning.append("High wear & tear expected - consider shorter routes")
        
        # Cost efficiency reasoning
        if cost_efficiency > 0.7:
            reasoning.append("High cost efficiency")
        elif cost_efficiency < 0.3:
            reasoning.append("Low cost efficiency - consider alternative routes")
        
        # Operational risk reasoning
        if operational_risk < 0.3:
            reasoning.append("Low operational risk")
        elif operational_risk > 0.7:
            reasoning.append("High operational risk - ensure maintenance is up to date")
        
        # Train-specific reasoning
        if train.mileage > 35000:
            reasoning.append("High mileage train - shorter routes recommended")
        
        if train.maintenance_interval > 60:
            reasoning.append("Long time since maintenance - consider preventive maintenance")
        
        if train.operational_readiness < 0.7:
            reasoning.append("Low operational readiness - monitor closely")
        
        # Route-specific reasoning
        if route.complexity > 15:
            reasoning.append("Complex route with many stops")
        
        if route.time_of_day == 'peak':
            reasoning.append("Peak hour route - higher demand")
        
        if route.weather_impact > 0.7:
            reasoning.append("Weather conditions may impact performance")
        
        return reasoning
    
    def _fallback_recommendations(self, train: TrainFeatures, available_routes: List[Route]) -> List[RouteRecommendation]:
        """Fallback recommendations when models are not trained"""
        recommendations = []
        
        for route in available_routes:
            # Simple heuristic-based scoring
            wear_tear_score = min(1.0, (train.mileage / 50000) + (route.distance / 100))
            cost_efficiency = 0.8 if route.time_of_day == 'peak' else 0.6
            operational_risk = 0.3 if train.operational_readiness > 0.8 else 0.7
            
            overall_score = self._calculate_overall_score(wear_tear_score, cost_efficiency, operational_risk)
            
            reasoning = [
                "Using fallback heuristics (models not trained)",
                f"Route distance: {route.distance}km",
                f"Route complexity: {route.complexity} stops"
            ]
            
            recommendations.append(RouteRecommendation(
                route=route,
                wear_tear_score=wear_tear_score,
                cost_efficiency=cost_efficiency,
                operational_risk=operational_risk,
                overall_score=overall_score,
                reasoning=reasoning
            ))
        
        recommendations.sort(key=lambda x: x.overall_score, reverse=True)
        return recommendations
    
    def save_models(self):
        """Save trained models to disk"""
        try:
            os.makedirs('models', exist_ok=True)
            
            if self.wear_tear_model:
                joblib.dump(self.wear_tear_model, 'models/wear_tear_model.pkl')
            if self.cost_efficiency_model:
                joblib.dump(self.cost_efficiency_model, 'models/cost_efficiency_model.pkl')
            if self.operational_risk_model:
                joblib.dump(self.operational_risk_model, 'models/operational_risk_model.pkl')
            
            # Save feature importance
            import json
            with open('models/feature_importance.json', 'w') as f:
                json.dump(self.feature_importance, f, indent=2)
                
        except Exception as e:
            print(f"Error saving models: {e}")
    
    def load_models(self):
        """Load trained models from disk"""
        try:
            if os.path.exists('models/wear_tear_model.pkl'):
                self.wear_tear_model = joblib.load('models/wear_tear_model.pkl')
            if os.path.exists('models/cost_efficiency_model.pkl'):
                self.cost_efficiency_model = joblib.load('models/cost_efficiency_model.pkl')
            if os.path.exists('models/operational_risk_model.pkl'):
                self.operational_risk_model = joblib.load('models/operational_risk_model.pkl')
            
            # Load feature importance
            import json
            if os.path.exists('models/feature_importance.json'):
                with open('models/feature_importance.json', 'r') as f:
                    self.feature_importance = json.load(f)
            
            self.is_trained = all([
                self.wear_tear_model,
                self.cost_efficiency_model,
                self.operational_risk_model
            ])
            
            return self.is_trained
            
        except Exception as e:
            print(f"Error loading models: {e}")
            return False
    
    def get_feature_importance(self) -> Dict[str, Dict[str, float]]:
        """Get feature importance for all models"""
        return self.feature_importance

# Global optimizer instance
route_optimizer = RouteOptimizer()


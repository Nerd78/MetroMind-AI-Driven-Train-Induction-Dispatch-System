import sys
import os
import pandas as pd
import numpy as np

# Change directory to ml-service/app so models directory is created properly
target_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(target_dir)
sys.path.append(target_dir)

from route_optimizer import route_optimizer

def generate_synthetic_data(num_samples=1000):
    np.random.seed(42)
    
    # Generate features
    train_mileage = np.random.uniform(5000, 50000, num_samples)
    route_distance = np.random.uniform(5, 50, num_samples)
    route_complexity = np.random.randint(5, 25, num_samples)
    time_of_day = np.random.choice(['peak', 'off-peak', 'night'], num_samples)
    weather_impact = np.random.uniform(0, 1, num_samples)
    maintenance_interval = np.random.randint(1, 90, num_samples)
    fitness_status = np.random.choice(['valid', 'expiring', 'expired'], num_samples, p=[0.8, 0.15, 0.05])
    job_card_status = np.random.choice(['closed', 'open', 'critical'], num_samples, p=[0.7, 0.2, 0.1])
    operational_readiness = np.random.uniform(0.3, 1.0, num_samples)
    last_breakdown_days = np.random.randint(1, 365, num_samples)
    average_speed = np.random.uniform(20, 60, num_samples)
    
    # Generate targets based on features to make the model learn intuitive relationships
    # Wear & Tear: increases with mileage, complexity, low maintenance
    wear_tear = (train_mileage / 50000)*0.3 + (route_complexity / 25)*0.3 + (1 - maintenance_interval/90)*0.2 + weather_impact * 0.2
    
    # Cost Efficiency: high when distance is high but complexity is low
    cost_eff = (route_distance / 50)*0.4 + (1 - route_complexity/25)*0.3 + (average_speed/60)*0.3
    
    # Operational Risk: high when readiness is low, job cards are open/critical, fitness is not valid
    status_risk = [0 if f == 'valid' else 0.5 if f == 'expiring' else 1 for f in fitness_status]
    job_risk = [0 if j == 'closed' else 0.5 if j == 'open' else 1 for j in job_card_status]
    op_risk = (1 - operational_readiness)*0.4 + np.array(status_risk)*0.3 + np.array(job_risk)*0.3
    
    # Clip to 0-1
    wear_tear = np.clip(wear_tear, 0, 1)
    cost_eff = np.clip(cost_eff, 0, 1)
    op_risk = np.clip(op_risk, 0, 1)
    
    df = pd.DataFrame({
        'train_mileage': train_mileage,
        'route_distance': route_distance,
        'route_complexity': route_complexity,
        'time_of_day': time_of_day,
        'weather_impact': weather_impact,
        'maintenance_interval': maintenance_interval,
        'fitness_status': fitness_status,
        'job_card_status': job_card_status,
        'operational_readiness': operational_readiness,
        'last_breakdown_days': last_breakdown_days,
        'average_speed': average_speed,
        'wear_tear_score': wear_tear,
        'cost_efficiency': cost_eff,
        'operational_risk': op_risk
    })
    
    return df

print("Generating synthetic historical routing data...")
df = generate_synthetic_data(5000)

print("Training Route Optimizer Models (wear & tear, cost efficiency, risk)...")
success = route_optimizer.train_models(df)

if success:
    print("✅ XGBoost models generated successfully in ml-service/app/models/")
else:
    print("❌ Failed to generate models.")

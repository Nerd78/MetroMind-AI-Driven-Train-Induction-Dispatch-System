import sys
import os

target_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(target_dir)
sys.path.append(target_dir)

from route_optimizer import route_optimizer, TrainFeatures, Route

# 1. Load the actual XGBoost models we just trained
print("Loading trained models...")
success = route_optimizer.load_models()
if not success:
    print("Failed to load models. Quitting.")
    sys.exit(1)

# 2. Define a very problematic train
# High mileage, old maintenance, expired fitness
bad_train = TrainFeatures(
    train_id="KMRL-BAD",
    mileage=48000.0,
    maintenance_interval=85,
    fitness_status="expired",
    job_card_status="critical",
    operational_readiness=0.1,
    last_breakdown_days=5,
    average_speed=25.0,
    total_operating_hours=15000.0
)

# 3. Define a very healthy train
healthy_train = TrainFeatures(
    train_id="KMRL-GOOD",
    mileage=6000.0,
    maintenance_interval=2,
    fitness_status="valid",
    job_card_status="closed",
    operational_readiness=0.95,
    last_breakdown_days=300,
    average_speed=40.0,
    total_operating_hours=1000.0
)

# Define a single intense target route
target_route = Route(
    id="R1",
    name="Long Peak Route",
    distance=45.0,
    complexity=20,
    time_of_day="peak",
    weather_impact=0.8,
    branding_priority="high",
    cleaning_required=True,
    estimated_duration=120
)

print(f"\n--- Testing Problematic Train ({bad_train.train_id}) ---")
bad_recommendations = route_optimizer.recommend_routes(bad_train, [target_route])
bad_rec = bad_recommendations[0]
print(f"Wear & Tear Predict (0 is best, 1 is worst): {bad_rec.wear_tear_score:.2f}")
print(f"Cost Efficiency Predict (0 is worst, 1 is best): {bad_rec.cost_efficiency:.2f}")
print(f"Operational Risk Predict (0 is best, 1 is worst): {bad_rec.operational_risk:.2f}")
print(f"OVERALL MATCH SCORE: {bad_rec.overall_score:.2f}")
print("Reasoning:")
for r in bad_rec.reasoning:
    print(f" - {r}")


print(f"\n--- Testing Healthy Train ({healthy_train.train_id}) ---")
good_recommendations = route_optimizer.recommend_routes(healthy_train, [target_route])
good_rec = good_recommendations[0]
print(f"Wear & Tear Predict (0 is best, 1 is worst): {good_rec.wear_tear_score:.2f}")
print(f"Cost Efficiency Predict (0 is worst, 1 is best): {good_rec.cost_efficiency:.2f}")
print(f"Operational Risk Predict (0 is best, 1 is worst): {good_rec.operational_risk:.2f}")
print(f"OVERALL MATCH SCORE: {good_rec.overall_score:.2f}")
print("Reasoning:")
for r in good_rec.reasoning:
    print(f" - {r}")

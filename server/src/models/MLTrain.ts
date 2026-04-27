import mongoose, { Schema } from 'mongoose';

export interface MLTrainDoc {
  train_id: string;
  trip_id: string;
  stop_sequence: number;
  stop_id: string;
  arrival_time: string;
  departure_time: string;
  timepoint: number;
  shape_dist_traveled: number;
  direction_id: number;
  shape_id: string;
  route_type: number;
  stop_lat: number;
  stop_lon: number;
  fitness_status: string;
  job_card_status: string;
  branding_priority: string;
  maintenance_status: string;
  branding_schedule: string;
  mileage_balancing?: number;
  mileage_km: number;
  cleaning_schedule: string;
  target_op: string;
  operational_readiness: number;
  risk_factors: string[];
  recommendation: string;
  priority: string;
  confidence: number;
}

const MLTrainSchema = new Schema<MLTrainDoc>(
  {
    train_id: { type: String, required: true, index: true, unique: true },
    trip_id: { type: String, index: true },
    stop_sequence: { type: Number },
    stop_id: { type: String },
    arrival_time: { type: String },
    departure_time: { type: String },
    timepoint: { type: Number },
    shape_dist_traveled: { type: Number },
    direction_id: { type: Number },
    shape_id: { type: String },
    route_type: { type: Number },
    stop_lat: { type: Number },
    stop_lon: { type: Number },
    fitness_status: { type: String, index: true },
    job_card_status: { type: String, index: true },
    branding_priority: { type: String, index: true },
    maintenance_status: { type: String, index: true },
    branding_schedule: { type: String },
    mileage_balancing: { type: Number, index: true },
    mileage_km: { type: Number, index: true },
    cleaning_schedule: { type: String },
    target_op: { type: String, index: true },
    operational_readiness: { type: Number, index: true },
    risk_factors: { type: [String], default: [] },
    recommendation: { type: String },
    priority: { type: String },
    confidence: { type: Number },
  },
  { timestamps: true }
);

export const MLTrain = mongoose.model<MLTrainDoc>('MLTrain', MLTrainSchema, 'ml_trains');




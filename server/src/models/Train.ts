import mongoose, { Schema } from 'mongoose';

export interface TrainDoc {
  trainsetId: string;
  depot: string;
  currentMileage: number;
  lastServiceDates: Record<string, Date>;
}

const TrainSchema = new Schema<TrainDoc>({
  trainsetId: { type: String, required: true, unique: true, index: true },
  depot: { type: String, required: true },
  currentMileage: { type: Number, default: 0 },
  lastServiceDates: { type: Map, of: Date, default: {} },
}, { timestamps: true });

export const Train = mongoose.model<TrainDoc>('Train', TrainSchema);


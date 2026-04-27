import mongoose, { Schema } from 'mongoose';

export interface JobCardDoc {
  jobId: string;
  trainId: string; // trainsetId
  source: 'Maximo';
  status: 'open' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedDowntimeHours: number;
}

const JobCardSchema = new Schema<JobCardDoc>(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    trainId: { type: String, required: true, index: true },
    source: { type: String, enum: ['Maximo'], required: true },
    status: { type: String, enum: ['open', 'closed'], required: true, index: true },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    estimatedDowntimeHours: { type: Number, default: 0 },
  },
  { timestamps: true }
);

JobCardSchema.index({ trainId: 1, status: 1 });

export const JobCard = mongoose.model<JobCardDoc>('JobCard', JobCardSchema);



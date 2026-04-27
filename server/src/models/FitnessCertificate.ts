import mongoose, { Schema } from 'mongoose';

export interface FitnessCertificateDoc {
  trainId: string; // trainsetId
  department: string;
  validFrom: Date;
  validTo: Date;
  clearanceStatus: 'open' | 'clear' | 'warning';
}

const FitnessCertificateSchema = new Schema<FitnessCertificateDoc>(
  {
    trainId: { type: String, index: true, required: true },
    department: { type: String, index: true, required: true },
    validFrom: { type: Date, required: true },
    validTo: { type: Date, required: true },
    clearanceStatus: { type: String, enum: ['open', 'clear', 'warning'], required: true },
  },
  { timestamps: true }
);

FitnessCertificateSchema.index({ trainId: 1, department: 1, validTo: -1 });

export const FitnessCertificate = mongoose.model<FitnessCertificateDoc>(
  'FitnessCertificate',
  FitnessCertificateSchema
);



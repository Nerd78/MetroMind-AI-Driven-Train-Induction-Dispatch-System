import mongoose, { Schema } from 'mongoose';

export interface BrandingDoc {
  trainId: string;
  advertiserId: string;
  requiredExposureHours: number;
  activeWindow: { start: Date; end: Date };
}

const BrandingSchema = new Schema<BrandingDoc>(
  {
    trainId: { type: String, required: true, index: true },
    advertiserId: { type: String, required: true, index: true },
    requiredExposureHours: { type: Number, default: 0 },
    activeWindow: {
      start: { type: Date, required: true },
      end: { type: Date, required: true },
    },
  },
  { timestamps: true }
);

BrandingSchema.index({ trainId: 1, 'activeWindow.end': -1 });

export const Branding = mongoose.model<BrandingDoc>('Branding', BrandingSchema);



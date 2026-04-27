import mongoose, { Schema } from 'mongoose';

export interface StablingGeometryDoc {
  depotId: string;
  bayId: string;
  coordinates: [number, number][];
  connectTo: string[];
  shuntCost: number;
}

const StablingGeometrySchema = new Schema<StablingGeometryDoc>(
  {
    depotId: { type: String, required: true, index: true },
    bayId: { type: String, required: true, index: true },
    coordinates: { type: [[Number]], default: [] },
    connectTo: { type: [String], default: [] },
    shuntCost: { type: Number, default: 0 },
  },
  { timestamps: true }
);

StablingGeometrySchema.index({ depotId: 1, bayId: 1 }, { unique: true });

export const StablingGeometry = mongoose.model<StablingGeometryDoc>(
  'StablingGeometry',
  StablingGeometrySchema
);



import mongoose, { Schema } from 'mongoose';

export interface MileageLedgerDoc {
  trainId: string;
  date: Date;
  kilometresOperated: number;
  componentHours: Record<string, number>;
}

const MileageLedgerSchema = new Schema<MileageLedgerDoc>(
  {
    trainId: { type: String, required: true, index: true },
    date: { type: Date, required: true, index: true },
    kilometresOperated: { type: Number, default: 0 },
    componentHours: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

MileageLedgerSchema.index({ trainId: 1, date: -1 });

export const MileageLedger = mongoose.model<MileageLedgerDoc>('MileageLedger', MileageLedgerSchema);



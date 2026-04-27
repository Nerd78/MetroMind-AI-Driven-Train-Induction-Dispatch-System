import mongoose, { Schema } from 'mongoose';

export interface CleaningSlotDoc {
  date: Date;
  bayId: string;
  manpowerAvailable: number;
  slotStart: string; // HH:mm
  slotEnd: string;   // HH:mm
}

const CleaningSlotSchema = new Schema<CleaningSlotDoc>(
  {
    date: { type: Date, required: true, index: true },
    bayId: { type: String, required: true, index: true },
    manpowerAvailable: { type: Number, default: 0 },
    slotStart: { type: String, required: true },
    slotEnd: { type: String, required: true },
  },
  { timestamps: true }
);

CleaningSlotSchema.index({ date: 1, bayId: 1 });

export const CleaningSlot = mongoose.model<CleaningSlotDoc>('CleaningSlot', CleaningSlotSchema);



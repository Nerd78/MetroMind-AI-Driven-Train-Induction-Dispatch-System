import mongoose, { Schema } from 'mongoose';

export interface InductionLogDoc {
  timestamp: Date;
  date: string; // YYYY-MM-DD scheduled date
  inputSnapshot: any;
  chosenRankedList: any[];
  reasons: Record<string, any>;
  conflicts: any[];
  metrics: Record<string, any>;
}

const InductionLogSchema = new Schema<InductionLogDoc>(
  {
    timestamp: { type: Date, default: () => new Date() },
    date: { type: String, required: true, index: true },
    inputSnapshot: { type: Schema.Types.Mixed },
    chosenRankedList: { type: [Schema.Types.Mixed], default: [] },
    reasons: { type: Schema.Types.Mixed, default: {} },
    conflicts: { type: [Schema.Types.Mixed], default: [] },
    metrics: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const InductionLog = mongoose.model<InductionLogDoc>('InductionLog', InductionLogSchema);



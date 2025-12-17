import mongoose from 'mongoose';

const HISTORY_TTL_SECONDS = 180 * 24 * 60 * 60;

export type HistoryDoc = {
  clientId: string;
  ip: string;
  timestamp: Date;
  rates: Record<string, number>;
};

const schema = new mongoose.Schema<HistoryDoc>(
  {
    clientId: { type: String, required: true, index: true },
    ip: { type: String, required: true },
    timestamp: { type: Date, required: true, index: true },
    rates: { type: Object, required: true }
  },
  { versionKey: false }
);

schema.index({ clientId: 1, timestamp: -1 });
schema.index({ timestamp: 1 }, { expireAfterSeconds: HISTORY_TTL_SECONDS });

export const HistoryModel = mongoose.model<HistoryDoc>('History', schema);

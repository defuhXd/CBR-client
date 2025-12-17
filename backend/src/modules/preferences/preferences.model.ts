import mongoose from 'mongoose';

export type PreferencesDoc = {
  clientId: string;
  currencies: string[];
  updatedAt: Date;
  createdAt: Date;
};

const schema = new mongoose.Schema<PreferencesDoc>(
  {
    clientId: { type: String, required: true, index: true, unique: true },
    currencies: { type: [String], required: true }
  },
  { timestamps: true }
);

export const PreferencesModel = mongoose.model<PreferencesDoc>('Preferences', schema);

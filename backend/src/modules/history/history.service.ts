import { HistoryModel } from './history.model.js';

export class HistoryService {
  async saveRecord(input: {
    clientId: string;
    ip: string;
    timestamp: Date;
    rates: Record<string, number>;
  }) {
    await HistoryModel.create(input);
  }

  async last10(clientId: string) {
    return HistoryModel.find({ clientId }).sort({ timestamp: -1 }).limit(10).lean();
  }
}

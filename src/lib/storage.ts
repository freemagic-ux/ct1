import localforage from 'localforage';
import { ErrorRecord } from './types';

localforage.config({
  name: 'ErrorQuestionBook',
  storeName: 'records'
});

export const storage = {
  async saveRecord(record: ErrorRecord): Promise<void> {
    const records = await this.getRecords();
    records.unshift(record);
    await localforage.setItem('error_records', records);
  },

  async getRecords(): Promise<ErrorRecord[]> {
    const records = await localforage.getItem<ErrorRecord[]>('error_records');
    return records || [];
  },

  async deleteRecords(ids: string[]): Promise<void> {
    const records = await this.getRecords();
    const filtered = records.filter(r => !ids.includes(r.id));
    await localforage.setItem('error_records', filtered);
  }
};

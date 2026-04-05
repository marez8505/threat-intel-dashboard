import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

export const enrichIOC = (raw) => client.post('/enrich', { raw });
export const getHistory = () => client.get('/history');
export const getHistoryEntry = (id) => client.get(`/history/${id}`);
export const clearHistory = () => client.delete('/history');
export const exportCSV = () => window.open('/api/export/csv', '_blank');
export const exportJSON = () => window.open('/api/export/json', '_blank');

export default client;

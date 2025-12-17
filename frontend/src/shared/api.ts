import axios from 'axios';
import { getClientId, persistClientId } from './clientId';

export const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10_000
});

api.interceptors.request.use((config) => {
  config.headers = config.headers ?? {};
  config.headers['X-Client-Id'] = getClientId();
  return config;
});

api.interceptors.response.use((resp) => {
  const headerId = resp.headers['x-client-id'] ?? resp.headers['X-Client-Id'];
  if (typeof headerId === 'string' && headerId) {
    persistClientId(headerId);
  }
  return resp;
});

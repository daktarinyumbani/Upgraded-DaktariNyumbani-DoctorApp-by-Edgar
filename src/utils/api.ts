import axios from 'axios';

const api = axios.create({
  baseURL: 'https://backend.admindaktarinyumbani.org/api/v1',
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export default api;

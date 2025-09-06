import axios from 'axios';

export const API_BASE_URL = {
  apiUrlConfig: ' https://tnbsg.org/v1/api/',
  // apiUrlConfig: 'http://localhost:3000/api',

};

export const api = axios.create({
  baseURL: API_BASE_URL.apiUrlConfig,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});



export default api;
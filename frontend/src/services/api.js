import axios from 'axios';

const api = axios.create({
  baseURL: 'https://convertly-backend-1wy5.onrender.com',
  headers: {
    'Content-Type': 'multipart/form-data',
  },
  responseType: 'blob', 
});

export default api;

import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:8000'
).replace(/\/$/, '');

const publicApi = axios.create({
  baseURL: `${API_BASE_URL}/public/exhibitor`,
  headers: {'Content-Type': 'application/json'},
  timeout: 20000,
});

export type ExhibitorApplication = {
  name: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  city: string;
  prositeUrl: string;
  category: string;
};

export const submitExhibitorApplication = async (payload: ExhibitorApplication) => {
  const {data} = await publicApi.post<{success: boolean; message: string}>('/', payload);
  return data;
};

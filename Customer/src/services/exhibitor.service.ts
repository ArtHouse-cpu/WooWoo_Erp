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
  alternativePhone?: string;
};

export type ExhibitorOrder = {
  success: boolean;
  mode: 'razorpay' | 'paid';
  keyId?: string;
  orderId?: string;
  amount?: number;
  currency?: string;
  completionToken?: string;
  detailsPending?: boolean;
};

export const createExhibitorOrder = async (payload: ExhibitorApplication) => {
  const {data} = await publicApi.post<ExhibitorOrder>('/order', payload);
  return data;
};

export const verifyExhibitorPayment = async (payload: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) => {
  const {data} = await publicApi.post<{
    success: boolean;
    message: string;
    completionToken?: string;
    detailsPending?: boolean;
  }>('/verify', payload);
  return data;
};

export const completeExhibitorApplication = async (payload: {
  completionToken: string;
  prositeUrl?: string;
  portfolioUrl?: string;
  category: string;
}) => {
  const {data} = await publicApi.post<{success: boolean; message: string}>('/complete', payload);
  return data;
};

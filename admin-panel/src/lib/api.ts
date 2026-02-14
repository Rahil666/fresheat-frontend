import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const endpoints = {
  auth: {
    login: (credentials: any) => api.post('/auth/login', credentials),
    getMe: () => api.get('/auth/me'),
  },
  categories: {
    getAll: () => api.get('/categories'),
    create: (data: any) => api.post('/categories', data),
    update: (id: string, data: any) => api.put(`/categories/${id}`, data),
    delete: (id: string) => api.delete(`/categories/${id}`),
  },
  products: {
    getAll: (params?: any) => api.get('/products', { params }),
    getById: (id: string) => api.get(`/products/${id}`),
    create: (data: FormData) => api.post('/products', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  update: (id: string, data: FormData) => api.put(`/products/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
    delete: (id: string) => api.delete(`/products/${id}`),
    getBrands: () => api.get('/products/brands'),
  },
  orders: {
    getAll: () => api.get('/orders/admin/all'),
    updateStatus: (id: string, status: string) => api.patch(`/orders/${id}/status`, { status }),
    updatePaymentStatus: (id: string, status: string) => api.patch(`/orders/${id}/payment-status`, { status }),
    updateDetails: (id: string, data: any) => api.put(`/orders/${id}`, data),
    delete: (id: string) => api.delete(`/orders/${id}`),
    create: (data: any) => api.post('/orders', data),
  },
};

export default api;

import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If 401 Unauthorized, maybe redirect to login or clear token?
    // For now just reject.
    return Promise.reject(error.response?.data || error.message);
  }
);

export const endpoints = {
  auth: {
    login: (credentials: any) => api.post('/auth/login', credentials),
    register: (data: any) => api.post('/auth/register', data),
    me: () => api.get('/auth/me'),
  },
  products: {
    getAll: (params?: any) => api.get('/products', { params }),
    getBrands: () => api.get('/products/brands'),
    getBySlug: (slug: string) => api.get(`/products/${slug}`),
    create: (data: any) => api.post('/products', data),
    update: (id: string, data: any) => api.put(`/products/${id}`, data),
    delete: (id: string) => api.delete(`/products/${id}`),
  },
  wishlist: {
    get: () => api.get('/wishlist'),
    add: (product_id: string) => api.post('/wishlist', { product_id }),
    remove: (productId: string) => api.delete(`/wishlist/${productId}`),
  },
  addresses: {
    get: () => api.get('/addresses'),
    create: (data: any) => api.post('/addresses', data),
    update: (id: string, data: any) => api.put(`/addresses/${id}`, data),
    delete: (id: string) => api.delete(`/addresses/${id}`),
    setDefault: (id: string) => api.put(`/addresses/${id}/default`),
  },
  categories: {
    getAll: () => api.get('/categories'),
  },
  cart: {
    get: () => api.get('/cart'),
    add: (data: any) => api.post('/cart', data),
    update: (data: any) => api.put('/cart', data),
    remove: (productId: string, variantId?: string) => api.delete(`/cart/${productId}`, { params: { variant_id: variantId } }),
    clear: () => api.delete('/cart'),
  },
  orders: {
    place: (data: any) => api.post('/orders', data),
    getAll: () => api.get('/orders'),
    getById: (id: string) => api.get(`/orders/${id}`),
    cancel: (id: string) => api.post(`/orders/${id}/cancel`),
  }
};

export default api;

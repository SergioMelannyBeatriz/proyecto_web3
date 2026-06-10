import api from './api';

export const getProducts = () => api.get('/products');
export const createProduct = (payload) => api.post('/products', payload);
export const updateProduct = (id, payload) => api.put(`/products/${id}`, payload);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const getProduct = (id) => api.get(`/products/${id}`);

import api from './api';

export const createOrder = (payload) => api.post('/orders', payload);
export const getOrders = () => api.get('/orders');
export const getMyOrders = () => api.get('/orders/my');
export const getInvoice = (orderId) => api.get(`/orders/${orderId}/receipt`, { responseType: 'arraybuffer' });
export const updateOrder = (id, payload) => api.put(`/orders/${id}`, payload);
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

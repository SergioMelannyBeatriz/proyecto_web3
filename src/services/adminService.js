import api from './api';

export const getAdminStats = () => api.get('/admin/stats');
export const getAdminUsers = () => api.get('/admin/users');
export const getAdminLogs = () => api.get('/logs');
export const getAdminOrders = () => api.get('/admin/orders');
export const getAdminSalesToday = () => api.get('/admin/stats/sales-today');
export const getReporteVentas = () => api.get('/admin/reporte-ventas');

import { Router } from 'express';
import { getUsers } from '../controllers/user.controller.js';
import { getStats, getSalesToday, getWeeklySalesReport } from '../controllers/stats.controller.js';
import { getAdminOrders } from '../controllers/order.controller.js';
import { authenticated } from '../middlewares/auth.middleware.js';
import { authorizeAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticated, authorizeAdmin);
router.get('/users', getUsers);
router.get('/stats', getStats);
router.get('/orders', getAdminOrders);
router.get('/stats/sales-today', getSalesToday);
router.get('/reporte-ventas', getWeeklySalesReport);

export default router;

import { Router } from 'express';
import { createOrder, getOrders, getMyOrders, updateOrder, deleteOrder } from '../controllers/order.controller.js';
import { generateInvoice } from '../controllers/invoice.controller.js';
import { authenticated } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', authenticated, createOrder);
router.get('/my', authenticated, getMyOrders);
router.get('/', authenticated, getOrders);
router.get('/:id/receipt', authenticated, generateInvoice);
router.get('/:id/invoice', authenticated, generateInvoice);
router.put('/:id', authenticated, updateOrder);
router.delete('/:id', authenticated, deleteOrder);

export default router;

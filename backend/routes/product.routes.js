import { Router } from 'express';
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/product.controller.js';
import { authenticated } from '../middlewares/auth.middleware.js';
import { authorizeAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', authenticated, authorizeAdmin, createProduct);
router.put('/:id', authenticated, authorizeAdmin, updateProduct);
router.delete('/:id', authenticated, authorizeAdmin, deleteProduct);

export default router;

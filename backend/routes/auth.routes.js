import { Router } from 'express';
import { register, login, logout } from '../controllers/auth.controller.js';
import { authenticated } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', authenticated, logout);

export default router;

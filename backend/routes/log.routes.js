import { Router } from 'express';
import { getLogs } from '../controllers/log.controller.js';
import { authenticated } from '../middlewares/auth.middleware.js';
import { authorizeAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.get('/', authenticated, authorizeAdmin, getLogs);

export default router;

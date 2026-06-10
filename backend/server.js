import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';
import logRoutes from './routes/log.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { initializeDatabase } from './models/index.js';
import { errorHandler } from './middlewares/error.middleware.js';

dotenv.config();

const app = express();
app.set('trust proxy', true);
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/admin', adminRoutes);
app.use(errorHandler);

const port = process.env.PORT || 4000;
initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Backend escuchando en http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Error inicializando la BD:', error);
  });

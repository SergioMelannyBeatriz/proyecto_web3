import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export const authenticated = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || '';
    const token = authorization.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'Token faltante.' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ where: { id: payload.id, deleted: false, active: true } });
    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado.' });
    }

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  } catch {
    return res.status(401).json({ message: 'Token inválido.' });
  }
};

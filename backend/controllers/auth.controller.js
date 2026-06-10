import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, AccessLog } from '../models/index.js';
import { getPasswordStrength } from '../utils/password.util.js';

const createToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
};

const normalizeIp = (rawIp) => {
  if (!rawIp) return null;

  const ip = Array.isArray(rawIp) ? rawIp[0] : String(rawIp);
  const firstEntry = ip.split(',')[0].trim();

  if (firstEntry === '::1' || firstEntry === '0:0:0:0:0:0:0:1') {
    return '127.0.0.1';
  }

  const mappedIpv4 = firstEntry.match(/::ffff:(\d+\.\d+\.\d+\.\d+)/);
  if (mappedIpv4) {
    return mappedIpv4[1];
  }

  return firstEntry;
};

const getClientIp = (req) => {
  const headerIp = req.headers['x-forwarded-for'];
  const remoteIp = req.ip || req.connection?.remoteAddress;
  return normalizeIp(headerIp || remoteIp);
};

const saveAccessLog = async (userId, action, eventType, req) => {
  await AccessLog.create({
    userId,
    action,
    eventType,
    ip: getClientIp(req),
    browser: req.headers['user-agent'] || 'unknown',
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'El correo ya está registrado.' });
    }

    const strength = getPasswordStrength(password);
    if (strength === 'débil') {
      return res.status(400).json({ message: 'La contraseña es demasiado débil.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'user',
      passwordStrength: strength,
    });

    await saveAccessLog(user.id, 'registro', 'acceso', req);

    return res.status(201).json({ message: 'Usuario creado correctamente.' });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password, captcha, captchaToken } = req.body;
    if (!email || !password || !captcha || !captchaToken) {
      return res.status(400).json({ message: 'Email, contraseña y captcha son requeridos.' });
    }

    try {
      const decoded = Buffer.from(captchaToken, 'base64').toString('utf8');
      const [a, b, timestamp] = decoded.split(':');
      const expectedAnswer = (Number(a) + Number(b)).toString();
      const elapsed = Date.now() - Number(timestamp);

      if (captcha.trim() !== expectedAnswer) {
        return res.status(400).json({ message: 'Captcha inválido.' });
      }
      if (!timestamp || Number.isNaN(Number(timestamp)) || elapsed > 1000 * 60 * 10) {
        return res.status(400).json({ message: 'Captcha expirado. Regenera e intenta de nuevo.' });
      }
    } catch {
      return res.status(400).json({ message: 'Captcha inválido.' });
    }

    const user = await User.findOne({ where: { email, deleted: false, active: true } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const token = createToken(user);
    await saveAccessLog(user.id, 'login', 'ingreso', req);

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await saveAccessLog(req.user.id, 'logout', 'salida', req);
    }
    return res.json({ message: 'Logout exitoso.' });
  } catch (error) {
    next(error);
  }
};

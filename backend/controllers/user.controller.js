import { User } from '../models/index.js';

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      where: { deleted: false },
      attributes: ['id', 'name', 'email', 'role', 'active', 'passwordStrength', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

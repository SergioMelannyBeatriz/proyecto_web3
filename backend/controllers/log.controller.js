import { AccessLog, User } from '../models/index.js';

export const getLogs = async (req, res, next) => {
  try {
    const logs = await AccessLog.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(logs);
  } catch (error) {
    next(error);
  }
};

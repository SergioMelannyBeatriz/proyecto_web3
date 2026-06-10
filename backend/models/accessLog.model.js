import { DataTypes } from 'sequelize';

export const AccessLogModel = (sequelize) => {
  return sequelize.define('AccessLog', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    eventType: {
      type: DataTypes.ENUM('ingreso', 'salida', 'acceso'),
      allowNull: false,
      defaultValue: 'acceso',
    },
    ip: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    browser: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    meta: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {},
    },
  });
};

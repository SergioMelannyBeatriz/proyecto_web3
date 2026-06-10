import { sequelize } from '../config/database.js';
import { UserModel } from './user.model.js';
import { ProductModel } from './product.model.js';
import { OrderModel } from './order.model.js';
import { OrderItemModel } from './orderItem.model.js';
import { AccessLogModel } from './accessLog.model.js';
import { getPasswordStrength } from '../utils/password.util.js';
import bcrypt from 'bcrypt';

export const User = UserModel(sequelize);
export const Product = ProductModel(sequelize);
export const Order = OrderModel(sequelize);
export const OrderItem = OrderItemModel(sequelize);
export const AccessLog = AccessLogModel(sequelize);

User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(AccessLog, { foreignKey: 'userId', as: 'logs' });
AccessLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'orderItems' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

export const initializeDatabase = async () => {
  await sequelize.sync({ alter: true });

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@dulcebolivia.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const strength = getPasswordStrength(adminPassword);
    await User.create({
      name: 'Administrador Dulce Bolivia',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      active: true,
      deleted: false,
      passwordStrength: strength,
    });
    console.log(`Admin creado: ${adminEmail}`);
  }

  const initialProducts = [
    { name: 'Café Espresso', description: 'Intenso y aromático.', price: 2.0, category: 'cafes', image: '/assets/latte.jpg' },
    { name: 'Café Latte', description: 'Con leche vaporizada y espuma.', price: 2.5, category: 'cafes', image: '/assets/capu.jpg' },
    { name: 'Café Americano', description: 'Ligero y suave.', price: 2.0, category: 'cafes', image: '/assets/cafe2.jpg' },
    { name: 'Capuccino', description: 'Con espuma cremosa.', price: 2.8, category: 'cafes', image: '/assets/cafe3.jpg' },
    { name: 'Empanada de Pollo', description: 'Deliciosa empanada rellena de pollo sazonado.', price: 2.5, category: 'empanadas', image: '/assets/emp1.jpg' },
    { name: 'Empanada de Carne', description: 'Empanada tradicional con carne molida y especias.', price: 2.8, category: 'empanadas', image: '/assets/emp2.jpg' },
    { name: 'Empanada de Queso', description: 'Rellena de queso fundido y especias.', price: 2.5, category: 'empanadas', image: '/assets/emp3.jpg' },
    { name: 'Empanada de Espinaca', description: 'Con espinaca fresca y queso crema.', price: 2.7, category: 'empanadas', image: '/assets/empanada.jpg' },
    { name: 'Croissant', description: 'Crujiente por fuera, suave por dentro.', price: 2.0, category: 'masas-dulces', image: '/assets/mas1.jpg' },
    { name: 'Roll de Canela', description: 'Con glaseado dulce y aroma a canela.', price: 2.5, category: 'masas-dulces', image: '/assets/mas2.jpg' },
    { name: 'Tarta de Frutas', description: 'Con base de hojaldre y frutas frescas.', price: 3.0, category: 'masas-dulces', image: '/assets/mas3.jpg' },
    { name: 'Pastelito de Chocolate', description: 'Relleno cremoso con cobertura suave.', price: 2.8, category: 'masas-dulces', image: '/assets/mas4.jpg' },
    { name: 'Quiche de Jamón', description: 'Tarta salada con jamón y queso.', price: 3.0, category: 'masas-saladas', image: '/assets/sal1.jpg' },
    { name: 'Panecillo de Queso', description: 'Con queso gratinado en la superficie.', price: 2.2, category: 'masas-saladas', image: '/assets/sal2.jpg' },
    { name: 'Tarta de Espinaca', description: 'Hojaldre con espinaca y crema.', price: 3.5, category: 'masas-saladas', image: '/assets/sal3.jpg' },
    { name: 'Empanadilla de Verdura', description: 'Rellena de vegetales salteados.', price: 2.7, category: 'masas-saladas', image: '/assets/sal4.jpg' },
    { name: 'Limonada', description: 'Refrescante y natural.', price: 1.8, category: 'refrescos', image: '/assets/ref1.jpg' },
    { name: 'Jugo de Naranja', description: 'Exprimido al momento.', price: 2.0, category: 'refrescos', image: '/assets/ref2.jpg' },
    { name: 'Té Frío', description: 'Con sabor a durazno.', price: 1.9, category: 'refrescos', image: '/assets/ref3.jpg' },
    { name: 'Refresco de Frutilla', description: 'Dulce y con hielo.', price: 2.2, category: 'refrescos', image: '/assets/ref4.jpg' },
  ];

  for (const product of initialProducts) {
    await Product.findOrCreate({
      where: { name: product.name, category: product.category },
      defaults: {
        description: product.description,
        price: product.price,
        image: product.image,
        category: product.category,
        active: true,
        deleted: false,
      },
    });
  }
  console.log('Productos iniciales creados o ya existentes.');
};

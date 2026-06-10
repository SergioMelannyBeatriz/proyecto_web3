import { Order, User, OrderItem } from '../models/index.js';
import { Op } from 'sequelize';

export const getStats = async (req, res, next) => {
  try {
    const orders = await Order.findAll({ where: { deleted: false } });
    const usersCount = await User.count({ where: { deleted: false } });

    const productSales = {};
    const ordersByDay = {};

    orders.forEach((order) => {
      const dateKey = new Date(order.createdAt).toLocaleDateString('es-BO');
      ordersByDay[dateKey] = (ordersByDay[dateKey] || 0) + 1;

      (order.items || []).forEach((item) => {
        productSales[item.productName] = (productSales[item.productName] || 0) + item.quantity;
      });
    });

    res.json({
      usersCount,
      productSales: Object.entries(productSales).map(([name, quantity]) => ({ name, quantity })),
      ordersByDay: Object.entries(ordersByDay).map(([date, count]) => ({ date, count })),
    });
  } catch (error) {
    next(error);
  }
};

export const getSalesToday = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const orders = await Order.findAll({
      where: {
        deleted: false,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: tomorrow,
        },
      },
    });

    const sales = {};
    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const revenue = Number(item.subtotal || item.quantity * item.unitPrice || 0);
        sales[item.productName] = sales[item.productName] || { name: item.productName, quantity: 0, revenue: 0 };
        sales[item.productName].quantity += Number(item.quantity || 0);
        sales[item.productName].revenue += revenue;
      });
    });

    res.json(Object.values(sales));
  } catch (error) {
    next(error);
  }
};

export const getWeeklySalesReport = async (req, res, next) => {
  try {
    const now = new Date();
    const dayIndex = (now.getDay() + 6) % 7; // Monday = 0, Sunday = 6
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayIndex);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    const orders = await Order.findAll({
      where: {
        deleted: false,
        createdAt: {
          [Op.gte]: startOfWeek,
          [Op.lt]: endOfWeek,
        },
      },
      include: [{ model: OrderItem, as: 'orderItems' }],
      order: [['createdAt', 'ASC']],
    });

    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const weeklySales = days.map((label) => ({ day: label, revenue: 0, orders: 0 }));
    const productStats = {};
    let totalRevenue = 0;
    let totalOrders = 0;

    orders.forEach((order) => {
      const orderDate = new Date(order.createdAt);
      const index = (orderDate.getDay() + 6) % 7;
      weeklySales[index].revenue += order.total || 0;
      weeklySales[index].orders += 1;
      totalRevenue += order.total || 0;
      totalOrders += 1;

      (order.orderItems || []).forEach((item) => {
        const key = item.productName || `Producto ${item.productId}`;
        if (!productStats[key]) {
          productStats[key] = {
            name: key,
            quantity: 0,
            revenue: 0,
          };
        }
        productStats[key].quantity += item.quantity || 0;
        productStats[key].revenue += item.subtotal || (item.quantity * item.unitPrice) || 0;
      });
    });

    const productRanking = Object.values(productStats).sort((a, b) => b.quantity - a.quantity);
    const topProduct = productRanking[0] || { name: 'Sin ventas', quantity: 0, revenue: 0 };
    const totalProductRevenue = productRanking.reduce((sum, item) => sum + item.revenue, 0);

    const productRankingWithPercent = productRanking.map((item) => ({
      ...item,
      percent: totalProductRevenue > 0 ? Number(((item.revenue / totalProductRevenue) * 100).toFixed(1)) : 0,
    }));

    res.json({
      totalRevenue,
      totalOrders,
      topProduct,
      weeklySales,
      productRanking: productRankingWithPercent,
    });
  } catch (error) {
    next(error);
  }
};

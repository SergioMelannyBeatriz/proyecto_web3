import { Order, Product, User, OrderItem } from '../models/index.js';

export const createOrder = async (req, res, next) => {
  try {
    const { items, notes } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Debes incluir al menos un artículo en el pedido.' });
    }

    const enrichedItems = [];

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!item.productId || Number.isNaN(quantity) || quantity < 1) {
        return res.status(400).json({ message: 'Cada artículo debe tener una cantidad válida mayor o igual a 1.' });
      }
      const product = await Product.findOne({ where: { id: item.productId, deleted: false, active: true } });
      if (!product) {
        return res.status(400).json({ message: `Producto no válido: ${item.productId}` });
      }
      enrichedItems.push({
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice: product.price,
        subtotal: quantity * product.price,
      });
    }

    const total = enrichedItems.reduce((sum, item) => sum + item.subtotal, 0);

    const order = await Order.create({
      userId: req.user.id,
      items: enrichedItems,
      total,
      notes: notes || '',
    });

    await OrderItem.bulkCreate(
      enrichedItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      }))
    );

    const orderWithItems = await Order.findOne({
      where: { id: order.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    });

    res.status(201).json(orderWithItems);
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? { deleted: false } : { userId: req.user.id, deleted: false };
    const orders = await Order.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: OrderItem, as: 'orderItems' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id, deleted: false },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: OrderItem, as: 'orderItems' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getAdminOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { deleted: false },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: OrderItem, as: 'orderItems' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.id, deleted: false } });
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado.' });
    }
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado.' });
    }
    const { status } = req.body;
    if (status && ['pendiente', 'confirmado', 'entregado'].includes(status)) {
      await order.update({ status });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.id, deleted: false } });
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado.' });
    }
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado.' });
    }
    await order.update({ deleted: true, active: false });
    res.json({ message: 'Pedido eliminado lógicamente.' });
  } catch (error) {
    next(error);
  }
};

import PDFDocument from 'pdfkit';
import { Order, User } from '../models/index.js';

export const generateInvoice = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, deleted: false },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    });

    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado.' });
    }

    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({ message: 'No autorizado.' });
    }

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.status(200);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=pedido-${order.id}.pdf`);
    res.setHeader('Cache-Control', 'no-store');

    doc.on('error', (error) => {
      if (!res.headersSent) {
        next(error);
      } else {
        res.destroy(error);
      }
    });
    res.on('error', (error) => {
      doc.destroy(error);
    });

    doc.pipe(res);
    doc.fontSize(20).text('Cafetería Dulce Bolivia', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Factura / Pedido #: ${order.id}`);
    doc.text(`Cliente: ${order.user.name}`);
    doc.text(`Email: ${order.user.email}`);
    doc.text(`Fecha: ${new Date(order.createdAt).toLocaleString('es-BO')}`);
    doc.text(`Estado: ${order.status}`);
    doc.moveDown();

    doc.fontSize(14).text('Productos comprados');
    doc.moveDown(0.5);

    const tableTop = doc.y;
    doc.fontSize(10);
    doc.text('Producto', 50, tableTop);
    doc.text('Cantidad', 250, tableTop);
    doc.text('Precio', 330, tableTop);
    doc.text('Subtotal', 420, tableTop);
    doc.moveDown();

    const items = Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : (order.orderItems || []).map((item) => ({
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        }));

    items.forEach((item) => {
      const y = doc.y;
      doc.text(item.productName || 'Producto', 50, y);
      doc.text(String(item.quantity || 0), 250, y);
      doc.text(`Bs ${Number(item.unitPrice || 0).toFixed(2)}`, 330, y);
      doc.text(`Bs ${Number(item.subtotal || (item.quantity * item.unitPrice) || 0).toFixed(2)}`, 420, y);
      doc.moveDown();
    });

    doc.moveDown();
    doc.text(`Total: Bs ${Number(order.total || 0).toFixed(2)}`, { align: 'right' });
    doc.moveDown(1);
    doc.text('Gracias por su compra en Dulce Bolivia.', { align: 'center' });

    doc.end();
  } catch (error) {
    next(error);
  }
};

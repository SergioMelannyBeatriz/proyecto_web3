import React, { useEffect, useState } from 'react';
import { Button, Card, Container, Table } from 'react-bootstrap';
import { getAdminOrders } from '../services/adminService.js';
import { getInvoice } from '../services/orderService.js';
import useAuth from '../hooks/useAuth.js';

const AdminPedidos = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const response = await getAdminOrders();
      setOrders(response.data);
      setError('');
    } catch (err) {
      setError('Error cargando los pedidos de clientes.');
    }
  };

  const downloadInvoice = async (orderId) => {
    try {
      const response = await getInvoice(orderId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `pedido-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('No se pudo descargar la factura del pedido.');
    }
  };

  const getOrderItems = (order) => {
    if (!order) return [];
    if (Array.isArray(order.items) && order.items.length > 0) return order.items;
    if (Array.isArray(order.orderItems) && order.orderItems.length > 0) {
      return order.orderItems.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      }));
    }
    return [];
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <Container className="my-5">
      <h1 className="mb-4">Pedidos de clientes</h1>
      <p className="text-muted">Bienvenido, {user?.name || 'Administrador'}. Aquí puedes revisar todos los pedidos de clientes y descargar sus facturas.</p>
      {error && <p className="text-danger">{error}</p>}

      {orders.length === 0 ? (
        <Card className="shadow-sm p-4">
          <p>No hay pedidos de clientes disponibles en este momento.</p>
        </Card>
      ) : (
        orders.map((order) => (
          <Card key={order.id} className="mb-4 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-3 flex-column flex-md-row gap-2">
                <div>
                  <Card.Title>Pedido #{order.id}</Card.Title>
                  <Card.Subtitle className="text-muted">
                    {order.user?.name || 'Cliente desconocido'} - {order.user?.email || 'Sin correo'}
                  </Card.Subtitle>
                </div>
                <div className="text-end">
                  <p className="mb-1">Estado: <strong>{order.status}</strong></p>
                  <p className="mb-0">Total: <strong>Bs {Number(order.total || 0).toFixed(2)}</strong></p>
                  <p className="text-muted mb-0">{new Date(order.createdAt).toLocaleString('es-BO')}</p>
                </div>
              </div>

              <Table striped responsive>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio unitario</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {getOrderItems(order).map((item, index) => (
                    <tr key={index}>
                      <td>{item.productName || `Producto ${item.productId}`}</td>
                      <td>{item.quantity}</td>
                      <td>Bs {Number(item.unitPrice || 0).toFixed(2)}</td>
                      <td>Bs {Number(item.subtotal || item.quantity * (item.unitPrice || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <div className="d-flex justify-content-end">
                <Button variant="warning" onClick={() => downloadInvoice(order.id)}>
                  Descargar factura
                </Button>
              </div>
            </Card.Body>
          </Card>
        ))
      )}
    </Container>
  );
};

export default AdminPedidos;

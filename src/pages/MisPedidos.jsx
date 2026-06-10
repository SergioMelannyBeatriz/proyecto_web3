import React, { useEffect, useState } from 'react';
import { Button, Card, Container, ListGroup, Modal, Table } from 'react-bootstrap';
import { getMyOrders, getInvoice } from '../services/orderService.js';

const MisPedidos = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const loadOrders = async () => {
    try {
      const response = await getMyOrders();
      setOrders(response.data);
    } catch {
      setError('Error cargando tus pedidos.');
    }
  };

  const downloadInvoice = async (orderId) => {
    try {
      const response = await getInvoice(orderId);
      const contentType = response.headers['content-type'] || '';
      if (!contentType.includes('application/pdf')) {
        const text = new TextDecoder().decode(response.data);
        const message = text ? text : 'El servidor no devolvió un PDF válido.';
        throw new Error(message);
      }
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recibo-pedido-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      const message = error.response?.data
        ? await new Response(error.response.data).text().catch(() => null)
        : error.message;
      setError(message || 'No se pudo descargar la factura.');
    }
  };

  const handlePreview = (order) => {
    setSelectedOrder(order);
    setShowPreview(true);
  };

  const closePreview = () => {
    setSelectedOrder(null);
    setShowPreview(false);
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
    const fetch = async () => {
      await loadOrders();
    };
    fetch();
  }, []);

  return (
    <Container className="my-5">
      <h1>Mis pedidos</h1>
      {error && <p className="text-danger">{error}</p>}
      {orders.length === 0 ? (
        <p>Aún no tienes pedidos. Visita el menú y haz tu primer pedido.</p>
      ) : (
        orders.map((order) => {
          const orderItems = Array.isArray(order.items) && order.items.length > 0
            ? order.items
            : order.orderItems || [];

          return (
            <Card key={order.id} className="mb-3 shadow-sm">
              <Card.Body>
                <Card.Title>Pedido #{order.id}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">Estado: {order.status}</Card.Subtitle>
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
                    {orderItems.map((item, index) => (
                      <tr key={index}>
                        <td>{item.productName || `Producto ${item.productId}`}</td>
                        <td>{item.quantity}</td>
                        <td>Bs {Number(item.unitPrice || item.price || 0).toFixed(2)}</td>
                        <td>Bs {Number(item.subtotal || item.quantity * (item.unitPrice || item.price || 0)).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <p className="mt-3">Total: Bs {Number(order.total || 0).toFixed(2)}</p>
                <p className="text-muted">Creado: {new Date(order.createdAt).toLocaleString()}</p>
                <Button variant="warning" size="sm" onClick={() => handlePreview(order)}>
                  Imprimir recibo
                </Button>
              </Card.Body>
            </Card>
          );
        })
      )}
      <Modal show={showPreview} onHide={closePreview} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Vista previa del recibo</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder ? (
            <>
              <div className="mb-3">
                <h4>Cafetería Dulce Bolivia</h4>
                <p className="mb-1"><strong>Cliente:</strong> {selectedOrder.user?.name || 'Usuario'}</p>
                <p className="mb-1"><strong>Email:</strong> {selectedOrder.user?.email || 'Sin email'}</p>
                <p className="mb-1"><strong>Pedido #:</strong> {selectedOrder.id}</p>
                <p className="mb-1"><strong>Fecha:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                <p className="mb-1"><strong>Estado:</strong> {selectedOrder.status}</p>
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
                  {getOrderItems(selectedOrder).map((item, index) => (
                    <tr key={index}>
                      <td>{item.productName || `Producto ${item.productId}`}</td>
                      <td>{item.quantity}</td>
                      <td>Bs {Number(item.unitPrice || item.price || 0).toFixed(2)}</td>
                      <td>Bs {Number(item.subtotal || item.quantity * (item.unitPrice || item.price || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="text-end">
                <p className="mb-0"><strong>Total final:</strong> Bs {Number(selectedOrder.total || 0).toFixed(2)}</p>
              </div>
            </>
          ) : (
            <p>Cargando vista previa...</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closePreview}>
            Cancelar
          </Button>
          <Button
            variant="warning"
            onClick={() => selectedOrder && downloadInvoice(selectedOrder.id)}
          >
            Descargar PDF
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MisPedidos;

import React, { useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Form, ListGroup, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/Pedidos.css";
import cafeIlustracion from "../assets/mascota.png";
import { createOrder, getInvoice } from "../services/orderService.js";
import { getProducts } from "../services/productService.js";
import useAuth from "../hooks/useAuth.js";

function Pedidos() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const navigate = useNavigate();

  const cartItems = useMemo(
    () => items.filter((item) => item.quantity > 0),
    [items]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.quantity) * Number(item.price || 0), 0),
    [cartItems]
  );

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await getProducts();
        setProducts(response.data);
        setItems(response.data.map((product) => ({
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: 0,
        })));
      } catch {
        setMessage('No se pudieron cargar los productos.');
      }
    };
    loadProducts();
  }, []);

  const updateQuantity = (productId, quantity) => {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Number(quantity) }
          : item
      )
    );
  };

  const downloadInvoice = async (orderId) => {
    try {
      const response = await getInvoice(orderId);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `pedido-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setMessage('No se pudo descargar la factura.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setMessage('Debes iniciar sesión para realizar un pedido.');
      return;
    }
    const selectedItems = items.filter((item) => item.quantity > 0);
    if (selectedItems.length === 0) {
      setMessage('Selecciona al menos un producto.');
      return;
    }

    try {
      const response = await createOrder({ items: selectedItems, notes });
      setMessage('Pedido enviado correctamente. Redirigiendo a Mis pedidos...');
      setInvoiceOrderId(response.data.id);
      setNotes('');
      setItems((current) => current.map((item) => ({ ...item, quantity: 0 })));
      setTimeout(() => navigate('/mis-pedidos'), 900);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error al crear el pedido.');
    }
  };

  return (
    <section className="pedidos-section">
      <div className="pedidos-container">
        <div className="pedidos-texto pedido-formulario">
          <h2>Haz tu pedido</h2>
          <p>Completa la cantidad de los productos que quieras y envía tu orden al administrador.</p>
          <Form onSubmit={handleSubmit}>
            {products.length === 0 ? (
              <p>Cargando productos...</p>
            ) : (
              products.map((product) => (
                <Row className="align-items-center mb-3" key={product.id}>
                  <Col xs={7}>
                    <strong>{product.name}</strong>
                    <div className="text-muted">Bs {product.price.toFixed(2)}</div>
                  </Col>
                  <Col xs={5}>
                    <Form.Control
                      type="number"
                      min="0"
                      disabled={!user}
                      value={items.find((item) => item.productId === product.id)?.quantity || 0}
                      onChange={(e) => updateQuantity(product.id, e.target.value)}
                    />
                  </Col>
                </Row>
              ))
            )}
            {cartItems.length > 0 && (
              <Card className="mb-3 p-3 bg-light">
                <h5>Resumen del pedido</h5>
                <ListGroup variant="flush">
                  {cartItems.map((item) => (
                    <ListGroup.Item key={item.productId}>
                      {item.productName} x {item.quantity} — Bs {(item.price * item.quantity).toFixed(2)}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
                <div className="mt-3 fw-semibold">Total: Bs {cartTotal.toFixed(2)}</div>
              </Card>
            )}
            <Form.Group className="mb-3">
              <Form.Label>Notas adicionales</Form.Label>
              <Form.Control as="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Form.Group>
            <Button variant="warning" type="submit">Enviar pedido</Button>
          </Form>
          {message && <p className="mt-3 text-info">{message}</p>}
          {invoiceOrderId && (
            <Button variant="outline-warning" className="mt-2" onClick={() => downloadInvoice(invoiceOrderId)}>
              Descargar factura del pedido
            </Button>
          )}
          {!user && <p className="mt-3 text-danger">Inicia sesión para completar el pedido.</p>}
        </div>

        <div className="pedidos-imagen">
          <img src={cafeIlustracion} alt="Café dibujo" />
        </div>
      </div>
    </section>
  );
}

export default Pedidos;

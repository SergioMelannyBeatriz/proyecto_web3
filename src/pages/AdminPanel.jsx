import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Container, Form, Row, Table } from 'react-bootstrap';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import jsPDF from 'jspdf';
import { createProduct, deleteProduct, getProducts, updateProduct } from '../services/productService.js';
import { getInvoice } from '../services/orderService.js';
import { getAdminStats, getAdminUsers, getAdminLogs, getAdminOrders, getAdminSalesToday } from '../services/adminService.js';
import useAuth from '../hooks/useAuth.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminPanel = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [salesToday, setSalesToday] = useState([]);
  const [stats, setStats] = useState({ productSales: [], ordersByDay: [], usersCount: 0 });
  const [form, setForm] = useState({ name: '', description: '', price: '', image: '' });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const productsResponse = await getProducts();
      setProducts(productsResponse.data);
      const ordersResponse = await getAdminOrders();
      setOrders(ordersResponse.data);
      const statsResponse = await getAdminStats();
      setStats(statsResponse.data);
      const salesTodayResponse = await getAdminSalesToday();
      setSalesToday(salesTodayResponse.data);
      const usersResponse = await getAdminUsers();
      setUsers(usersResponse.data);
      const logsResponse = await getAdminLogs();
      setLogs(logsResponse.data);
    } catch {
      setMessage('Error cargando datos.');
    }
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

  useEffect(() => {
    const fetchData = async () => {
      await loadData();
    };
    fetchData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', description: '', price: '', image: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name || !form.description || !form.price) {
      setMessage('Por favor completa todos los campos obligatorios.');
      return;
    }
    try {
      if (editingId) {
        await updateProduct(editingId, { ...form, price: Number(form.price) });
        setMessage('Producto actualizado.');
      } else {
        await createProduct({ ...form, price: Number(form.price) });
        setMessage('Producto creado.');
      }
      resetForm();
      await loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'No se pudo guardar el producto.');
    }
  };

  const handleDelete = async (id) => {
    await deleteProduct(id);
    await loadData();
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      image: product.image || '',
    });
    setMessage('Editando producto.');
  };

  const chartData = {
    labels: stats.productSales.map((item) => item.name),
    datasets: [
      {
        label: 'Cantidad vendida',
        data: stats.productSales.map((item) => item.quantity),
        backgroundColor: 'rgba(255, 159, 64, 0.7)',
      },
    ],
  };

  const salesTodayChartData = {
    labels: salesToday.map((item) => item.name),
    datasets: [
      {
        label: 'Ingresos hoy (Bs)',
        data: salesToday.map((item) => item.revenue),
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
      },
    ],
  };

  const downloadProductsPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Reporte de productos - Dulce Bolivia', 14, 22);
    let y = 32;
    products.forEach((product) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(12);
      doc.text(`${product.name} - Bs ${product.price.toFixed(2)}`, 14, y);
      doc.text(product.description.slice(0, 90), 14, y + 6);
      y += 14;
    });
    doc.save('productos-dulce-bolivia.pdf');
  };

  return (
    <Container className="my-5">
      <h1 className="mb-4">Panel administrativo</h1>
      <p className="text-muted">Bienvenido, {user?.name}. Aquí puedes administrar productos, ver pedidos y generar reportes.</p>

      <Row className="gy-4">
        <Col lg={6}>
          <Card className="shadow-sm p-4">
            <h3>{editingId ? 'Editar producto' : 'Nuevo producto'}</h3>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre</Form.Label>
                <Form.Control value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Descripción</Form.Label>
                <Form.Control as="textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Precio</Form.Label>
                <Form.Control type="number" step="0.1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Imagen (URL)</Form.Label>
                <Form.Control value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              </Form.Group>
              <div className="d-flex gap-2">
                <Button type="submit" variant="warning">{editingId ? 'Actualizar' : 'Crear producto'}</Button>
                <Button variant="outline-secondary" onClick={resetForm}>Limpiar</Button>
              </div>
            </Form>
            {message && <p className="mt-3 text-success">{message}</p>}
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="shadow-sm p-4">
            <h3>Resumen</h3>
            <p>Productos totales: {products.length}</p>
            <p>Pedidos totales: {orders.length}</p>
            <Button variant="outline-warning" onClick={downloadProductsPdf}>Descargar PDF de productos</Button>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4 gy-4">
        <Col lg={8}>
          <Card className="shadow-sm p-4">
            <h3>Lista de productos</h3>
            <Table striped responsive>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Precio</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>Bs {product.price.toFixed(2)}</td>
                    <td>{product.active ? 'Sí' : 'No'}</td>
                    <td>
                      <Button size="sm" variant="outline-warning" onClick={() => handleEdit(product)}>Editar</Button>{' '}
                      <Button size="sm" variant="outline-danger" onClick={() => handleDelete(product.id)}>Eliminar</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="shadow-sm p-4 mb-4">
            <h3>Productos más pedidos</h3>
            <Bar data={chartData} options={{ responsive: true, plugins: { legend: { position: 'top' } } }} />
          </Card>
          <Card className="shadow-sm p-4 mb-4">
            <h3>Ventas del día</h3>
            <Bar data={salesTodayChartData} options={{ responsive: true, plugins: { legend: { position: 'top' } } }} />
          </Card>
          <Card className="shadow-sm p-4">
            <h3>Pedidos por día</h3>
            <Bar
              data={{
                labels: stats.ordersByDay.map((item) => item.date),
                datasets: [{
                  label: 'Pedidos',
                  data: stats.ordersByDay.map((item) => item.count),
                  backgroundColor: 'rgba(54, 162, 235, 0.7)',
                }],
              }}
              options={{ responsive: true, plugins: { legend: { display: false } } }}
            />
          </Card>
        </Col>
      </Row>

      <Row className="mt-4 gy-4">
        <Col lg={12}>
          <Card className="shadow-sm p-4">
            <h3>Usuarios registrados ({stats.usersCount})</h3>
            <Table striped responsive>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Fortaleza</th>
                  <th>Activo</th>
                  <th>Registrado</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.passwordStrength ? u.passwordStrength : 'N/A'}</td>
                    <td>{u.active ? 'Sí' : 'No'}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString('es-BO')}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4 gy-4">
        <Col lg={12}>
          <Card className="shadow-sm p-4">
            <h3>Pedidos recientes</h3>
            <Table striped responsive>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>Correo</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Total item</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Factura</th>
                </tr>
              </thead>
              <tbody>
                {orders.flatMap((order) =>
                  (order.items || []).map((item, index) => (
                    <tr key={`${order.id}-${index}`}>
                      <td>{order.id}</td>
                      <td>{order.user?.name || 'Cliente anónimo'}</td>
                      <td>{order.user?.email || 'N/A'}</td>
                      <td>{item.productName || `Producto ${item.productId}`}</td>
                      <td>{item.quantity}</td>
                      <td>Bs {Number(item.unitPrice || 0).toFixed(2)}</td>
                      <td>Bs {Number(item.subtotal || item.quantity * item.unitPrice || 0).toFixed(2)}</td>
                      <td>{new Date(order.createdAt).toLocaleString('es-BO')}</td>
                      <td>{order.status}</td>
                      <td>
                        <Button size="sm" variant="outline-warning" onClick={() => downloadInvoice(order.id)}>
                          PDF
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4 gy-4">
        <Col lg={12}>
          <Card className="shadow-sm p-4">
            <h3>Logs de acceso</h3>
            <Table striped responsive>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Evento</th>
                  <th>Acción</th>
                  <th>IP</th>
                  <th>Browser</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.user?.name || log.user?.email || 'desconocido'}</td>
                    <td>{log.eventType}</td>
                    <td>{log.action}</td>
                    <td>{log.ip || 'N/A'}</td>
                    <td>{log.browser || 'N/A'}</td>
                    <td>{new Date(log.createdAt).toLocaleString('es-BO')}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminPanel;

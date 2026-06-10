import React, { useEffect, useState } from 'react';
import { Card, Col, Container, Row, Table } from 'react-bootstrap';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { getReporteVentas } from '../services/adminService.js';
import useAuth from '../hooks/useAuth.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const ReporteVentas = () => {
  const { user } = useAuth();
  const [report, setReport] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    topProduct: { name: 'Sin ventas', quantity: 0, revenue: 0 },
    weeklySales: [],
    productRanking: [],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await getReporteVentas();
        setReport(response.data);
      } catch {
        setError('No se pudo cargar el reporte de ventas.');
      }
    };

    fetchReport();
  }, []);

  const chartData = {
    labels: report.weeklySales.map((item) => item.day),
    datasets: [
      {
        label: 'Total vendido (Bs)',
        data: report.weeklySales.map((item) => Number(item.revenue.toFixed(2))),
        borderColor: '#ff9f40',
        backgroundColor: 'rgba(255,159,64,0.2)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Ventas semanales' },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `Bs ${value}`,
        },
      },
    },
  };

  return (
    <Container className="my-5">
      <h1 className="mb-4">Reporte de ventas</h1>
      <p className="text-muted">Bienvenido, {user?.name || 'Administrador'}. Aquí tienes el resumen de ventas semanales y los productos más vendidos.</p>
      {error && <p className="text-danger">{error}</p>}
      <Row className="g-4 mb-4">
        <Col md={4}>
          <Card className="shadow-sm p-4 h-100">
            <h5>Total vendido</h5>
            <p className="display-6">Bs {report.totalRevenue.toFixed(2)}</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm p-4 h-100">
            <h5>Cantidad de pedidos</h5>
            <p className="display-6">{report.totalOrders}</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm p-4 h-100">
            <h5>Producto más vendido</h5>
            <p className="h4 mb-1">{report.topProduct.name}</p>
            <p className="mb-0">Cantidad: {report.topProduct.quantity}</p>
            <p className="mb-0">Ingresos: Bs {Number(report.topProduct.revenue || 0).toFixed(2)}</p>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm p-4">
            <h3>Gráfico de ventas semanales</h3>
            <Line data={chartData} options={chartOptions} />
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card className="shadow-sm p-4">
            <h3>Productos más vendidos</h3>
            <Table striped responsive>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Producto</th>
                  <th>Cantidad vendida</th>
                  <th>Total generado</th>
                  <th>% del total</th>
                </tr>
              </thead>
              <tbody>
                {report.productRanking.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4">
                      No hay ventas registradas esta semana.
                    </td>
                  </tr>
                ) : (
                  report.productRanking.map((item, index) => (
                    <tr key={item.name}>
                      <td>{index + 1}</td>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>Bs {Number(item.revenue).toFixed(2)}</td>
                      <td>{item.percent}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ReporteVentas;

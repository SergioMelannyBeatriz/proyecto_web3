import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import { registerUser } from "../services/authService.js";

const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

const Registro = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordStrength, setPasswordStrength] = useState('');

  const checkStrength = (password) => {
    const score = [/[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
    if (score <= 1) return 'Débil';
    if (score === 2 || score === 3) return 'Media';
    return 'Fuerte';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'password') {
      setPasswordStrength(checkStrength(value));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name || !form.email || !form.password) {
      setError('Todos los campos son obligatorios.');
      return;
    }
    if (!validateEmail(form.email)) {
      setError('Ingresa un correo válido.');
      return;
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    try {
      await registerUser(form);
      setSuccess('Cuenta creada correctamente. Inicia sesión.');
      setTimeout(() => navigate('/inicia'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Error en el registro.');
    }
  };

  return (
    <Container className="my-5" style={{ maxWidth: 550 }}>
      <Card className="shadow-sm border-0 p-4">
        <Card.Body>
          <h2 className="text-center mb-4" style={{ fontFamily: "'Dancing Script', cursive" }}>
            Crear Cuenta
          </h2>

          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="nombre">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control
                name="name"
                type="text"
                placeholder="Ingresa tu nombre"
                value={form.name}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                name="email"
                type="email"
                placeholder="ejemplo@correo.com"
                value={form.email}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="password">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                name="password"
                type="password"
                placeholder="Contraseña segura"
                value={form.password}
                onChange={handleChange}
              />
              {form.password && (
                <Form.Text className={passwordStrength === 'Fuerte' ? 'text-success' : passwordStrength === 'Débil' ? 'text-danger' : 'text-warning'}>
                  Fortaleza: {passwordStrength}
                </Form.Text>
              )}
            </Form.Group>

            <Button variant="warning" type="submit" className="w-100 fw-semibold">
              Registrarse
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Registro;

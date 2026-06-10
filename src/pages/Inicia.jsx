import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import useAuth from "../hooks/useAuth.js";

const makeCaptcha = () => {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return {
    question: `${a} + ${b} = ?`,
    answer: (a + b).toString(),
    token: btoa(`${a}:${b}:${Date.now()}`),
  };
};

const Inicia = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', captcha: '' });
  const [error, setError] = useState('');
  const [captcha, setCaptcha] = useState(makeCaptcha);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const isFormValid = useMemo(() => {
    return form.email.includes('@') && form.password.length >= 8 && form.captcha.trim().length > 0;
  }, [form]);

  const resetCaptcha = () => {
    setCaptcha(makeCaptcha());
    setForm((prev) => ({ ...prev, captcha: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.captcha.trim() !== captcha.answer) {
      setError('Captcha incorrecto. Intenta de nuevo.');
      resetCaptcha();
      return;
    }

    try {
      await login({
        email: form.email,
        password: form.password,
        captcha: form.captcha.trim(),
        captchaToken: captcha.token,
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Error en el inicio de sesión.');
      resetCaptcha();
    }
  };

  return (
    <Container className="my-5" style={{ maxWidth: 550 }}>
      <Card className="shadow-sm border-0 p-4">
        <Card.Body>
          <h2 className="text-center mb-4" style={{ fontFamily: "'Dancing Script', cursive" }}>
            Iniciar Sesión
          </h2>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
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
                placeholder="Tu contraseña"
                value={form.password}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="captcha">
              <Form.Label>Captcha: {captcha.question}</Form.Label>
              <Form.Control
                name="captcha"
                type="text"
                placeholder="Resuelve el captcha"
                value={form.captcha}
                onChange={handleChange}
              />
            </Form.Group>

            <Button variant="warning" type="submit" className="w-100 fw-semibold" disabled={!isFormValid}>
              Iniciar sesión
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Inicia;

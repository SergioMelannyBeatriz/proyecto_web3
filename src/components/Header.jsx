// src/components/Header.js
import React, { useState } from "react";
import { Navbar, Nav, NavDropdown, Container, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import logo from "../assets/logocafe.png";
import "../styles/Header.css";
import useAuth from "../hooks/useAuth.js";

function Header() {
  const [expanded, setExpanded] = useState(false);
  const { user, logout } = useAuth();

  return (
    <>
      <Navbar
        expanded={expanded}
        onToggle={() => setExpanded(!expanded)}
        expand="lg"
        fixed="top"
        variant="dark"
        className="custom-navbar shadow-sm"
        style={{
          backgroundColor: "rgba(55,35,15,0.85)",
          backdropFilter: "blur(6px)",
        }}
      >
        <Container>
          <Navbar.Brand
            as={Link}
            to="/"
            onClick={() => setExpanded(false)}
            className="d-flex align-items-center"
          >
            <img src={logo} height="60" alt="Dulce Bolivia Logo" />
            <span className="logo-text ms-3">Dulce Bolivia</span>
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="responsive-navbar-nav" />

          <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="mx-auto text-center">
              <Nav.Link as={Link} to="/" onClick={() => setExpanded(false)}>
                Inicio
              </Nav.Link>

              <NavDropdown title="Menú" id="nav-dropdown-menu">
                {[
                  { to: "/cafes", label: "Cafés" },
                  { to: "/empanadas", label: "Empanadas" },
                  { to: "/masas-dulces", label: "Masas Dulces" },
                  { to: "/masas-saladas", label: "Masas Saladas" },
                  { to: "/refrescos", label: "Refrescos" },
                ].map(({ to, label }) => (
                  <NavDropdown.Item
                    as={Link}
                    to={to}
                    key={label}
                    onClick={() => setExpanded(false)}
                  >
                    {label}
                  </NavDropdown.Item>
                ))}
              </NavDropdown>

              <Nav.Link
                as={Link}
                to="/nosotros"
                onClick={() => setExpanded(false)}
              >
                Nosotros
              </Nav.Link>
              <Nav.Link
                as={Link}
                to="/contacto"
                onClick={() => setExpanded(false)}
              >
                Contacto
              </Nav.Link>
            </Nav>

            <Nav className="ms-auto d-flex align-items-center gap-2">
              {user ? (
                <>
                  <Button
                    as={Link}
                    to="/mis-pedidos"
                    variant="outline-warning"
                    className="btn-auth"
                    onClick={() => setExpanded(false)}
                  >
                    Mis pedidos
                  </Button>
                  {user.role === 'admin' && (
                    <>
                      <Button
                        as={Link}
                        to="/reporte-ventas"
                        variant="warning"
                        className="btn-auth"
                        onClick={() => setExpanded(false)}
                      >
                        Admin
                      </Button>
                      <Button
                        as={Link}
                        to="/admin/pedidos"
                        variant="outline-warning"
                        className="btn-auth"
                        onClick={() => setExpanded(false)}
                      >
                        Pedidos admin
                      </Button>
                    </>
                  )}
                  <Button
                    variant="warning"
                    className="btn-auth"
                    onClick={() => {
                      logout();
                      setExpanded(false);
                    }}
                  >
                    Cerrar sesión
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/registro"
                    variant="outline-warning"
                    className="btn-auth"
                    onClick={() => setExpanded(false)}
                  >
                    Regístrate
                  </Button>
                  <Button
                    as={Link}
                    to="/inicia"
                    variant="warning"
                    className="btn-auth"
                    onClick={() => setExpanded(false)}
                  >
                    Inicio de sesión
                  </Button>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Espaciador para el navbar fijo */}
      <div style={{ height: "80px" }} />
    </>
  );
}

export default Header;

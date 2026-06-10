// src/components/Hero.js
import React from "react";
import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import cafebody from "../assets/hero.jpg";
import "../styles/Hero.css";

function Hero() {
  return (
    <header
      className="hero-section"
      style={{
        backgroundImage: `url(${cafebody})`,
      }}
    >
      <div className="hero d-flex align-items-center justify-content-start px-4">
        <div className="hero-text">
          <p className="quote">
            "El café ayuda a quien duerme poco y sueña mucho"
          </p>
          <h1>Dulce Bolivia</h1>
          <p>Más que café, una experiencia</p>
          <Button as={Link} to="/pedidos" variant="warning" className="btn-order mt-3">
            PIDE AQUÍ
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Hero;

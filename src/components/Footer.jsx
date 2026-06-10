import React from "react";
import "../styles/Footer.css";
import coffeeBeansBg from "../assets/fondo1.jpg";
import RedesSociales from "./RedesSociales";
import logo from "../assets/logo2.png";

function Footer() {
  return (
    <footer
      className="footer"
      style={{
        backgroundImage: `url(${coffeeBeansBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="footer-overlay">
        <div className="footer-top-center">
          <div className="footer-logo">
            <img src={logo} alt="Logo Dulce Bolivia" />
          </div>
          <h2 className="footer-contact-title">Contáctanos</h2>
        </div>

        <div className="footer-social">
          <h4>Síguenos</h4>
          <RedesSociales />
        </div>

        <p className="footer-copy">
          © {new Date().getFullYear()} Dulce Bolivia. Todos los derechos
          reservados.
        </p>
      </div>
    </footer>
  );
}

export default Footer;

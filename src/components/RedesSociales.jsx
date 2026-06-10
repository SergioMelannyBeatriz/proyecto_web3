// src/components/RedesSociales.js
import React from "react";
import facebook from "../assets/facebook.png";
import instagram from "../assets/instagram.png";
import whatsapp from "../assets/whatsapp.png";
import twitter from "../assets/twitter.png";
import tiktok from "../assets/tiktok.png"; // <-- Nuevo
import youtube from "../assets/youtube.png"; // <-- Nuevo
import "../styles/RedesSociales.css";

const RedesSociales = () => {
  return (
    <div className="redes-sociales">
      <a
        href="https://facebook.com"
        target="_blank"
        rel="noopener noreferrer"
        title="Facebook"
      >
        <img src={facebook} alt="Facebook" />
      </a>
      <a
        href="https://instagram.com"
        target="_blank"
        rel="noopener noreferrer"
        title="Instagram"
      >
        <img src={instagram} alt="Instagram" />
      </a>
      <a
        href="https://wa.me/59112345678"
        target="_blank"
        rel="noopener noreferrer"
        title="WhatsApp"
      >
        <img src={whatsapp} alt="WhatsApp" />
      </a>
      <a
        href="https://twitter.com"
        target="_blank"
        rel="noopener noreferrer"
        title="Twitter"
      >
        <img src={twitter} alt="Twitter" />
      </a>
      <a
        href="https://www.tiktok.com/@tu_usuario"
        target="_blank"
        rel="noopener noreferrer"
        title="TikTok"
      >
        <img src={tiktok} alt="TikTok" />
      </a>
      <a
        href="https://www.youtube.com/channel/tu_canal"
        target="_blank"
        rel="noopener noreferrer"
        title="YouTube"
      >
        <img src={youtube} alt="YouTube" />
      </a>
    </div>
  );
};

export default RedesSociales;

// src/pages/Contacto.js
import React from "react";
import RedesSociales from "../components/RedesSociales";
import "../styles/Contacto.css";

function Contacto() {
  return (
    <main className="container contacto-main py-5">
      <div className="text-center mb-5">
        <h1 className="contacto-title display-5 fw-bold">
          Contáctanos en nuestras redes sociales
        </h1>
        <p className="lead mt-3">
          Estamos encantados de escuchar tus opiniones, sugerencias o consultas.
        </p>
        <p className="text-muted">
          Puedes comunicarte con nosotros a través de los siguientes medios:
        </p>
      </div>

      <RedesSociales />

      <section className="mt-5 text-center">
        <h2 className="fw-semibold mb-3">O visítanos en nuestra tienda</h2>
        <p className="mb-1">
          <strong>Dirección:</strong> Calle Aroma #456, Sopocachi, La Paz
        </p>
        <p className="mb-1">
          <strong>Teléfono:</strong> +591 71234567
        </p>
        <p className="mb-1">
          <strong>Horario de atención:</strong> Lunes a Sábado, 8:00 - 20:00
        </p>
      </section>

      <div className="text-center mt-5">
        <h4 className="fw-normal text-muted">
          ¡Gracias por formar parte de nuestra comunidad cafetera!
        </h4>
      </div>
    </main>
  );
}

export default Contacto;

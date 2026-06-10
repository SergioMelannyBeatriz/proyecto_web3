// src/pages/Nosotros.js
import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/Nosotros.css";

// Asegúrate de que estas rutas sean correctas
import misionImg from "../assets/mision.jpg";
import visionImg from "../assets/vision.jpg";
import valoresImg from "../assets/valores.png";

function Nosotros() {
  return (
    <main className="nosotros-main container">
      <section className="text-center mb-5">
        <h1 className="display-4">Sobre Nosotros</h1>
        <p className="lead">
          En <strong>Dulce Bolivia</strong>, el café es más que una bebida; es
          una experiencia que conecta corazones y culturas.
        </p>
        <p>
          Somos un equipo apasionado por compartir los sabores auténticos y la
          calidez boliviana en cada taza, cada empanada, y cada sonrisa.
        </p>
      </section>

      <section className="row text-center mb-5">
        <div className="col-md-4 mb-4">
          <div className="p-4 rounded shadow-sm bg-light h-100">
            <img
              src={misionImg}
              alt="Misión"
              className="img-fluid mb-3 rounded imagen-seccion"
            />
            <h2>Misión</h2>
            <p>
              Brindar productos de alta calidad que reflejen la riqueza cultural
              y la tradición del café boliviano, ofreciendo un espacio acogedor
              para nuestra comunidad.
            </p>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="p-4 rounded shadow-sm bg-light h-100">
            <img
              src={visionImg}
              alt="Visión"
              className="img-fluid mb-3 rounded imagen-seccion"
            />
            <h2>Visión</h2>
            <p>
              Ser reconocidos como el lugar preferido donde se vive y se
              disfruta el café auténtico de Bolivia, promoviendo el desarrollo
              sostenible y el comercio justo.
            </p>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="p-4 rounded shadow-sm bg-light h-100">
            <img
              src={valoresImg}
              alt="Valores"
              className="img-fluid mb-3 rounded imagen-seccion"
            />
            <h2>Valores</h2>
            <ul className="list-unstyled values-list">
              <li>• Pasión por la calidad</li>
              <li>• Respeto por la cultura</li>
              <li>• Calidez y hospitalidad</li>
              <li>• Sostenibilidad y responsabilidad</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="text-center">
        <h2 className="team-title">Nuestro Equipo</h2>
        <p>
          Un grupo dedicado que trabaja con cariño para llevar hasta ti lo mejor
          del café y la gastronomía boliviana.
        </p>
      </section>
    </main>
  );
}

export default Nosotros;

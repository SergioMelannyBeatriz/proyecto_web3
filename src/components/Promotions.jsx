import React, { useState, useEffect } from "react";
import "../styles/Promotions.css";
import promo1Img from "../assets/promo1.png";
import promo2Img from "../assets/promo2.jpeg";
import promo3Img from "../assets/promo3.png";

const promotions = [
  {
    title: "Promo Café Doble",
    description: "Compra 2 cafés y lleva un 30% de descuento.",
    image: promo1Img,
  },
  {
    title: "Descuento en Salteñas",
    description: "20% off en todas las salteñas este fin de semana.",
    image: promo2Img,
  },
  {
    title: "Combo Empanada + Café",
    description: "Empanada + café latte a precio especial Bs.25.",
    image: promo3Img,
  },
];

function Promotions() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Cambiar promoción automáticamente cada 4 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) =>
        prev === promotions.length - 1 ? 0 : prev + 1
      );
    }, 4000);

    // Limpiar el intervalo cuando el componente se desmonte
    return () => clearInterval(interval);
  }, []);

  const prevPromo = () => {
    setCurrentIndex((prev) => (prev === 0 ? promotions.length - 1 : prev - 1));
  };

  const nextPromo = () => {
    setCurrentIndex((prev) => (prev === promotions.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="promotions-section">
      <h2>Promociones</h2>
      <div className="carousel">
        <button className="arrow left" onClick={prevPromo}>
          &#10094;
        </button>

        <div className="promo-card">
          <img
            src={promotions[currentIndex].image}
            alt={promotions[currentIndex].title}
          />
          <div className="promo-text">
            <h3>{promotions[currentIndex].title}</h3>
            <p>{promotions[currentIndex].description}</p>
          </div>
        </div>

        <button className="arrow right" onClick={nextPromo}>
          &#10095;
        </button>
      </div>
    </section>
  );
}

export default Promotions;

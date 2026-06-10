import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/Menu.css";

import cafeImg from "../assets/capu.jpg";
import empanadaImg from "../assets/empanada.jpg";
import masasDulcesImg from "../assets/masa.jpg";
import masasSaladasImg from "../assets/masa2.png";
import refrescosImg from "../assets/refresco.jpg";

function Menu() {
  const location = useLocation();

  const menuItems = [
    { id: "cafes", name: "Cafés", image: cafeImg, link: "/cafes" },
    {
      id: "empanadas",
      name: "Empanadas",
      image: empanadaImg,
      link: "/empanadas",
    },
    {
      id: "masasDulces",
      name: "Masas Dulces",
      image: masasDulcesImg,
      link: "/masas-dulces",
    },
    {
      id: "masasSaladas",
      name: "Masas Saladas",
      image: masasSaladasImg,
      link: "/masas-saladas",
    },
    {
      id: "refrescos",
      name: "Refrescos",
      image: refrescosImg,
      link: "/refrescos",
    },
  ];

  return (
    <section className="menu-section">
      <h2 className="menu-title">Nuestro Menú</h2>

      <nav className="menu-container" aria-label="Menú de productos">
        {menuItems.map((item) => (
          <Link
            to={item.link}
            key={item.id}
            className={`menu-item ${
              location.pathname === item.link ? "active" : ""
            }`}
            aria-current={location.pathname === item.link ? "page" : undefined}
          >
            <div className="menu-item-inner">
              <div className="menu-front">
                <img src={item.image} alt={item.name} />
              </div>
              <div className="menu-back" tabIndex="0" aria-label={item.name}>
                <span>{item.name}</span>
              </div>
            </div>
          </Link>
        ))}
      </nav>
    </section>
  );
}

export default Menu;

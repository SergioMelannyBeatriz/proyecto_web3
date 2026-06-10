import React from "react";
import "../styles/Products.css";
import cappuccinoImg from "../assets/capu.jpg";
import latteImg from "../assets/latte.jpg";
import empanadaImg from "../assets/empanada.jpg";
import saltenaImg from "../assets/saltena.jpg";

function Products() {
  return (
    <section className="products-section">
      <div className="products-container">
        <div className="product-item">
          <div className="product-description">
            <h2>Café Cappuccino</h2>
            <p>Una deliciosa mezcla de:</p>
            <ul>
              <li>Espresso intenso</li>
              <li>Leche espumosa cremosa</li>
              <li>Cacao en polvo para decorar</li>
            </ul>
            <p className="price">Bs 24.00</p>
          </div>
          <div className="product-image">
            <img src={cappuccinoImg} alt="Café Cappuccino" />
          </div>
        </div>

        <div className="product-item reverse">
          <div className="product-description">
            <h2>Café Latte</h2>
            <p>Un café suave preparado con:</p>
            <ul>
              <li>Espresso suave</li>
              <li>Leche al vapor cremosa</li>
            </ul>
            <p className="price">Bs 20.50</p>
          </div>
          <div className="product-image">
            <img src={latteImg} alt="Café Latte" />
          </div>
        </div>

        <div className="product-item">
          <div className="product-description">
            <h2>Empanada</h2>
            <p>Deliciosa empanada horneada con:</p>
            <ul>
              <li>Carne jugosa y sazonada</li>
              <li>Cebolla fresca</li>
              <li>Especias tradicionales bolivianas</li>
            </ul>
            <p className="price">Bs 14.00</p>
          </div>
          <div className="product-image">
            <img src={empanadaImg} alt="Empanada" />
          </div>
        </div>

        <div className="product-item reverse">
          <div className="product-description">
            <h2>Salteña</h2>
            <p>La tradicional salteña boliviana con:</p>
            <ul>
              <li>Relleno de carne jugosa</li>
              <li>Papa</li>
              <li>Huevo</li>
              <li>Toque dulce característico</li>
            </ul>
            <p className="price">Bs 17.50</p>
          </div>
          <div className="product-image">
            <img src={saltenaImg} alt="Salteña" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Products;

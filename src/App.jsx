// App.js
import React from "react";
import { Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Hero from "./components/Hero";
import Menu from "./components/Menu";
import Products from "./components/Products";
import Promotions from "./components/Promotions";
import Pedidos from "./components/Pedidos";
import Footer from "./components/Footer";
import Video from "./components/Video";
import Scroll from "./components/Scroll";

import Empanadas from "./pages/Empanadas";
import Cafes from "./pages/Cafes";
import MasasDulces from "./pages/MasasDulces";
import MasasSaladas from "./pages/MasasSaladas";
import Refrescos from "./pages/Refrescos";
import Nosotros from "./pages/Nosotros";
import Contacto from "./pages/Contacto";
import Registro from "./pages/Registro";
import Inicia from "./pages/Inicia";
import AdminPanel from "./pages/AdminPanel";
import AdminPedidos from "./pages/AdminPedidos";
import ReporteVentas from "./pages/ReporteVentas";
import MisPedidos from "./pages/MisPedidos";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

function App() {
  return (
    <>
      <Scroll />
      <Header />

      {/* Espaciador para navbar fijo */}
      <div style={{ height: "50px" }}></div>

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <Menu />
              <Products />
              <Video />
              <Promotions />
              <Pedidos />
            </>
          }
        />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/cafes" element={<Cafes />} />
        <Route path="/empanadas" element={<Empanadas />} />
        <Route path="/masas-dulces" element={<MasasDulces />} />
        <Route path="/masas-saladas" element={<MasasSaladas />} />
        <Route path="/refrescos" element={<Refrescos />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/inicia" element={<Inicia />} />
        <Route path="/pedidos" element={<Pedidos />} />
        <Route path="/mis-pedidos" element={<ProtectedRoute><MisPedidos /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route path="/admin/pedidos" element={<AdminRoute><AdminPedidos /></AdminRoute>} />
        <Route path="/reporte-ventas" element={<AdminRoute><ReporteVentas /></AdminRoute>} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;

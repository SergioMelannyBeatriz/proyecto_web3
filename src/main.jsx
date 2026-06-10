import "../node_modules/bootstrap/dist/css/bootstrap.min.css"; // Importa estilos Bootstrap
import '../node_modules/bootstrap-icons/font/bootstrap-icons.json'



import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // React Router para rutas

import App from "./App";
import { AuthProvider } from "./context/AuthContext.jsx";

const rootElement = document.getElementById("root");
const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);

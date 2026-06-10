# Cafetería Dulce Bolivia

Este proyecto es una aplicación fullstack basada en React + Vite para el frontend y NodeJS + Express con SQLite para el backend.

## Qué implementa

- Frontend en React con rutas SPA y diseño existente.
- Backend en Express con API REST modular.
- Base de datos SQLite con persistencia de usuarios, productos, pedidos y registros de acceso.
- Autenticación real con JWT.
- Registro y login funcionales.
- Roles admin/usuario con rutas protegidas.
- CRUD completo para productos con eliminación lógica.
- Validaciones en frontend y backend.
- CAPTCHA en inicio de sesión.
- Generación de PDF desde el panel admin.
- Gráficos estadísticos con Chart.js.

## Estructura del proyecto

- `backend/` - servidor Express, rutas, controladores, modelos, middlewares.
- `src/` - frontend React, componentes, páginas, servicios y contexto.
- `.env` - variables de entorno usadas por el backend.

## Instalación

1. Ejecuta `npm install` en la raíz del proyecto.
2. Asegúrate de tener `node` instalado.
3. El backend utiliza SQLite y generará el archivo `backend/database.sqlite` automáticamente.

## Ejecución

- Iniciar frontend: `npm run dev`
- Iniciar backend: `npm run backend`

Abre luego `http://localhost:5173` en tu navegador.

## Credenciales de administrador

- Email: `admin@dulcebolivia.com`
- Contraseña: `Admin123!`

## Scripts disponibles

- `npm run dev` - inicia Vite en modo desarrollo.
- `npm run backend` - inicia el servidor Express.
- `npm run build` - crea la versión de producción del frontend.
- `npm run lint` - ejecuta ESLint en el código.

## Notas

El backend está en `backend/server.js` y la base de datos se configura en `.env`. El frontend consume la API desde `src/services/api.js`.

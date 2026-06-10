
CREATE DATABASE IF NOT EXISTS dulcebolivia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


CREATE USER IF NOT EXISTS 'dulce_user'@'localhost' IDENTIFIED BY 'Dulce123!';
GRANT ALL PRIVILEGES ON dulcebolivia.* TO 'dulce_user'@'localhost';
FLUSH PRIVILEGES;

USE dulcebolivia;

-- Las tablas serán creadas automáticamente por Sequelize al iniciar el backend.

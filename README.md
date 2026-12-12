# Sistema Web de Inventario y Cotizaciones — Burgos & Gutiérrez S.A.C.

Aplicación web operativa desarrollada bajo arquitectura **MVC** con **Node.js**, **Express**, **MySQL / MariaDB** y vistas **EJS** para la gestión de inventario, control de stock mínimo y emisión de cotizaciones con tarificación diferenciada (**Mayorista / Minorista**).

## Características principales

- **Autenticación y roles:** Inicio de sesión con cifrado `bcryptjs`, sesiones con `express-session` y control de acceso por rol (`ADMIN` / `VENDEDOR`).
- **Inventario y kárdex:** Búsqueda por código o nombre, alertas automáticas cuando `stock_actual <= stock_minimo` y movimientos transaccionales (`ENTRADA`, `SALIDA`, `AJUSTE`) con bloqueo `SELECT ... FOR UPDATE`.
- **Cotizaciones duales:** Cálculo automático de tarifa mayorista o minorista, desglose de IGV (18%), guardado transaccional y exportación a **PDF membretado** (`pdfkit`).
- **Reportes y analítica:** Dashboard con gráficos **Chart.js** y exportación de inventario a **Excel (.xlsx)** (`exceljs`).
- **Optimización y despliegue:** Índices B-Tree (`database/optimization_indexes.sql`) y configuración de procesos con **PM2** (`ecosystem.config.js`).

## Estructura del proyecto

```text
sistema_web_burgos/
├── database/
│   ├── schema.sql
│   ├── seeders.sql
│   └── optimization_indexes.sql
├── src/
│   ├── config/db.js
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── public/css/
│   ├── routes/
│   ├── services/
│   ├── views/
│   └── server.js
├── ecosystem.config.js
└── package.json
```

## Ejecución local

1. Crear la base de datos ejecutando `database/schema.sql`, `database/seeders.sql` y `database/optimization_indexes.sql` en MySQL / MariaDB.
2. Copiar `.env.example` a `.env` y configurar las credenciales de base de datos.
3. Instalar dependencias e iniciar el servidor:
   ```bash
   npm install
   npm start
   ```
4. Acceder en `http://localhost:3000`.

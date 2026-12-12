const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones para alto rendimiento y reconexión automática
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_burgos_gutierrez',
  port: process.env.DB_PORT || 3306,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verificación de conectividad
pool.getConnection()
  .then(conn => {
    console.log('✅ Conexión exitosa a MySQL: db_burgos_gutierrez');
    conn.release();
  })
  .catch(err => {
    console.error('❌ Error al conectar con la base de datos MySQL:', err.message);
  });

module.exports = pool;

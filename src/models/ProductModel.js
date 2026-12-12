const db = require('../config/db');

class ProductModel {
  // Listar productos con filtros y datos de categoría
  static async getAll({ search = '', categoryId = null, limit = 50, offset = 0 } = {}) {
    let query = `
      SELECT p.*, c.nombre_categoria 
      FROM productos p 
      JOIN categorias c ON p.id_categoria = c.id_categoria 
      WHERE p.estado = 1
    `;
    const params = [];

    if (search) {
      query += ` AND (p.nombre LIKE ? OR p.codigo LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (categoryId) {
      query += ` AND p.id_categoria = ?`;
      params.push(categoryId);
    }

    query += ` ORDER BY p.nombre ASC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Obtener productos en alerta de stock mínimo
  static async getLowStock() {
    const [rows] = await db.query(`
      SELECT p.*, c.nombre_categoria, (p.stock_minimo - p.stock_actual) AS faltante
      FROM productos p
      JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE p.stock_actual <= p.stock_minimo AND p.estado = 1
      ORDER BY (p.stock_minimo - p.stock_actual) DESC
    `);
    return rows;
  }

  // Registrar movimiento de stock con transacción
  static async registerMovement(id_producto, id_usuario, tipo, cantidad, motivo) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // Bloquear fila de producto para evitar condiciones de carrera
      const [prodRows] = await connection.query(
        `SELECT stock_actual, nombre FROM productos WHERE id_producto = ? FOR UPDATE`,
        [id_producto]
      );

      if (prodRows.length === 0) {
        throw new Error('Producto no encontrado.');
      }

      const stockActual = prodRows[0].stock_actual;
      let nuevoStock = stockActual;

      if (tipo === 'ENTRADA') {
        nuevoStock += cantidad;
      } else if (tipo === 'SALIDA') {
        if (stockActual < cantidad) {
          throw new Error(`Stock insuficiente. Stock actual: ${stockActual}, solicitado: ${cantidad}`);
        }
        nuevoStock -= cantidad;
      } else if (tipo === 'AJUSTE') {
        nuevoStock = cantidad;
      }

      // 1. Actualizar tabla de productos
      await connection.query(
        `UPDATE productos SET stock_actual = ? WHERE id_producto = ?`,
        [nuevoStock, id_producto]
      );

      // 2. Registrar en tabla de movimientos (Kárdex)
      await connection.query(
        `INSERT INTO movimientos_inventario 
         (id_producto, id_usuario, tipo, cantidad, stock_anterior, stock_nuevo, motivo) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id_producto, id_usuario, tipo, cantidad, stockActual, nuevoStock, motivo]
      );

      await connection.commit();
      return { success: true, stockAnterior: stockActual, nuevoStock };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

module.exports = ProductModel;

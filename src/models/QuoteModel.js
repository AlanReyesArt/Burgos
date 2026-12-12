const db = require('../config/db');

class QuoteModel {
  // Crear cotización transaccional con precios diferenciados (Mayorista vs Minorista)
  static async createQuoteWithDetails({ id_usuario, id_cliente, tipo_tarifa, items, observaciones = '' }) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      let subtotalTotal = 0;
      const detalleProcesado = [];

      // Validar cada ítem y aplicar el precio correspondiente
      for (const item of items) {
        const [prodRows] = await connection.query(
          `SELECT id_producto, codigo, nombre, precio_minorista, precio_mayorista, stock_actual 
           FROM productos WHERE id_producto = ? AND estado = 1`,
          [item.id_producto]
        );

        if (prodRows.length === 0) {
          throw new Error(`Producto con ID ${item.id_producto} no encontrado.`);
        }

        const prod = prodRows[0];
        // Selección de tarifa según tipo de cliente
        const precioUnitario = (tipo_tarifa === 'MAYORISTA') 
          ? parseFloat(prod.precio_mayorista) 
          : parseFloat(prod.precio_minorista);

        const subtotalLinea = Math.round((precioUnitario * item.cantidad) * 100) / 100;
        subtotalTotal += subtotalLinea;

        detalleProcesado.push({
          id_producto: prod.id_producto,
          nombre: prod.nombre,
          cantidad: item.cantidad,
          precio_unitario: precioUnitario,
          subtotal_linea: subtotalLinea
        });
      }

      // Cálculo de impuestos (18% IGV en Perú)
      const subtotalBase = Math.round((subtotalTotal / 1.18) * 100) / 100;
      const igv = Math.round((subtotalTotal - subtotalBase) * 100) / 100;
      const totalGeneral = subtotalTotal;

      // Código de cotización correlativo
      const codigoCotizacion = `COT-${Date.now().toString().slice(-6)}`;

      // 1. Insertar Cabecera
      const [quoteResult] = await connection.query(
        `INSERT INTO cotizaciones 
         (codigo_cotizacion, id_usuario, id_cliente, tipo_tarifa, subtotal, igv, total, observaciones) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [codigoCotizacion, id_usuario, id_cliente, tipo_tarifa, subtotalBase, igv, totalGeneral, observaciones]
      );

      const idCotizacion = quoteResult.insertId;

      // 2. Insertar Detalle iterativo
      for (const det of detalleProcesado) {
        await connection.query(
          `INSERT INTO detalle_cotizacion 
           (id_cotizacion, id_producto, cantidad, precio_unitario, subtotal_linea) 
           VALUES (?, ?, ?, ?, ?)`,
          [idCotizacion, det.id_producto, det.cantidad, det.precio_unitario, det.subtotal_linea]
        );
      }

      // Confirmar transacción
      await connection.commit();

      return {
        id_cotizacion: idCotizacion,
        codigo_cotizacion: codigoCotizacion,
        subtotal: subtotalBase,
        igv,
        total: totalGeneral,
        tipo_tarifa,
        items: detalleProcesado
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Obtener cotización completa por ID (para vista o PDF)
  static async getById(idCotizacion) {
    const [headerRows] = await db.query(
      `SELECT c.*, cl.razon_social, cl.numero_documento, cl.direccion, cl.telefono, u.nombre as vendedor
       FROM cotizaciones c
       JOIN clientes cl ON c.id_cliente = cl.id_cliente
       JOIN usuarios u ON c.id_usuario = u.id_usuario
       WHERE c.id_cotizacion = ?`,
      [idCotizacion]
    );

    if (headerRows.length === 0) return null;

    const [itemRows] = await db.query(
      `SELECT d.*, p.codigo, p.nombre, p.unidad_medida
       FROM detalle_cotizacion d
       JOIN productos p ON d.id_producto = p.id_producto
       WHERE d.id_cotizacion = ?`,
      [idCotizacion]
    );

    return {
      ...headerRows[0],
      items: itemRows
    };
  }
}

module.exports = QuoteModel;

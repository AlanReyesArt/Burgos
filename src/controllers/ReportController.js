const db = require('../config/db');
const ProductModel = require('../models/ProductModel');
const ExcelReportService = require('../services/excelReportService');

class ReportController {
  // Renderizar Dashboard Analítico con datos reales de MySQL
  static async showDashboard(req, res) {
    try {
      const stats = await ReportController._fetchStats();
      res.render('reports/dashboard', {
        user: req.session.user,
        stats
      });
    } catch (error) {
      console.error('Error en dashboard:', error);
      res.status(500).send('Error al cargar reportes.');
    }
  }

  // API JSON para gráficos dinámicos en Chart.js
  static async getStatsApi(req, res) {
    try {
      const stats = await ReportController._fetchStats();
      res.json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Exportar inventario completo a Excel (.xlsx)
  static async exportInventoryExcel(req, res) {
    try {
      const products = await ProductModel.getAll({ limit: 500 });
      await ExcelReportService.generateInventoryExcel(products, res);
    } catch (error) {
      console.error('Error al exportar Excel:', error);
      res.status(500).send('Error al generar el reporte Excel.');
    }
  }

  static async _fetchStats() {
    const [[totales]] = await db.query(
      `SELECT COALESCE(SUM(total), 0) AS total_ventas, COUNT(*) AS total_cotizaciones FROM cotizaciones`
    );
    const [[mayoristas]] = await db.query(
      `SELECT COUNT(*) AS cant, COALESCE(SUM(total), 0) AS monto FROM cotizaciones WHERE tipo_tarifa = 'MAYORISTA'`
    );
    const [[minoristas]] = await db.query(
      `SELECT COUNT(*) AS cant, COALESCE(SUM(total), 0) AS monto FROM cotizaciones WHERE tipo_tarifa = 'MINORISTA'`
    );
    const [[prodCount]] = await db.query(`SELECT COUNT(*) AS total FROM productos WHERE estado = 1`);
    const lowStock = await ProductModel.getLowStock();

    const [topProducts] = await db.query(
      `SELECT p.nombre, COALESCE(SUM(d.cantidad), 0) AS unidades
       FROM productos p
       LEFT JOIN detalle_cotizacion d ON p.id_producto = d.id_producto
       WHERE p.estado = 1
       GROUP BY p.id_producto, p.nombre
       ORDER BY unidades DESC, p.stock_actual DESC
       LIMIT 5`
    );

    return {
      totalVentas: parseFloat(totales.total_ventas || 0),
      totalCotizaciones: totales.total_cotizaciones || 0,
      cotizacionesMayoristas: mayoristas.cant || 0,
      montoMayorista: parseFloat(mayoristas.monto || 0),
      montoMinorista: parseFloat(minoristas.monto || 0),
      totalProductos: prodCount.total || 0,
      alertasStock: lowStock.length,
      topProducts
    };
  }
}

module.exports = ReportController;

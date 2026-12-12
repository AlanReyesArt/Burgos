const ProductModel = require('../models/ProductModel');

class InventoryController {
  // Renderizar o devolver lista de productos
  static async listProducts(req, res) {
    try {
      const { search, category } = req.query;
      const products = await ProductModel.getAll({ search, categoryId: category });
      
      if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.json({ success: true, count: products.length, products });
      }
      
      res.render('inventory/index', { products, search: search || '' });
    } catch (error) {
      console.error('Error al listar inventario:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // API para obtener alertas de stock mínimo
  static async getLowStockAlerts(req, res) {
    try {
      const alerts = await ProductModel.getLowStock();
      res.json({
        success: true,
        totalAlertas: alerts.length,
        alertaCritica: alerts.length > 0,
        productos: alerts
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Registrar movimiento de almacén
  static async postMovement(req, res) {
    try {
      const { id_producto, tipo, cantidad, motivo } = req.body;
      const userId = req.session.user?.id || 1;

      const result = await ProductModel.registerMovement(
        id_producto,
        userId,
        tipo,
        parseInt(cantidad),
        motivo
      );

      res.json({ success: true, message: 'Movimiento registrado correctamente', data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = InventoryController;

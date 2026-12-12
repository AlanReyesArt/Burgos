const db = require('../config/db');
const QuoteModel = require('../models/QuoteModel');
const ProductModel = require('../models/ProductModel');
const QuotePdfService = require('../services/quotePdfService');

class QuoteController {
  // Vista para crear nueva cotización
  static async showCreate(req, res) {
    try {
      const [clients] = await db.query('SELECT * FROM clientes ORDER BY razon_social ASC');
      const products = await ProductModel.getAll({ limit: 100 });
      const [recentQuotes] = await db.query(
        `SELECT c.*, cl.razon_social FROM cotizaciones c
         JOIN clientes cl ON c.id_cliente = cl.id_cliente
         ORDER BY c.fecha_emision DESC LIMIT 10`
      );
      res.render('quotes/create', {
        user: req.session.user,
        clients,
        products,
        recentQuotes
      });
    } catch (error) {
      console.error('Error al cargar cotizador:', error);
      res.status(500).send('Error al cargar el módulo de cotizaciones.');
    }
  }

  // API / POST: Crear cotización transaccional
  static async createQuote(req, res) {
    try {
      const { id_cliente, tipo_tarifa, items, observaciones } = req.body;
      if (!id_cliente || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Seleccione un cliente y al menos un producto.' });
      }
      const userId = req.session.user?.id || 1;
      const quote = await QuoteModel.createQuoteWithDetails({
        id_usuario: userId,
        id_cliente,
        tipo_tarifa: tipo_tarifa === 'MAYORISTA' ? 'MAYORISTA' : 'MINORISTA',
        items,
        observaciones: observaciones || ''
      });
      res.status(201).json({ success: true, message: 'Cotización registrada exitosamente.', quote });
    } catch (error) {
      console.error('Error al crear cotización:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // API: Obtener detalle de cotización por ID
  static async getQuoteById(req, res) {
    try {
      const quote = await QuoteModel.getById(req.params.id);
      if (!quote) {
        return res.status(404).json({ success: false, message: 'Cotización no encontrada.' });
      }
      res.json({ success: true, quote });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Descargar cotización en PDF
  static async downloadPdf(req, res) {
    try {
      const quote = await QuoteModel.getById(req.params.id);
      if (!quote) {
        return res.status(404).send('Cotización no encontrada.');
      }
      QuotePdfService.generateQuotePdf(quote, res);
    } catch (error) {
      console.error('Error al generar PDF:', error);
      res.status(500).send('Error al generar el documento PDF.');
    }
  }
}

module.exports = QuoteController;

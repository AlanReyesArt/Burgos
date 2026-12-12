const PDFDocument = require('pdfkit');

class QuotePdfService {
  static generateQuotePdf(quoteData, res) {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    // Enviar headers para descarga del PDF en el navegador
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Cotizacion_${quoteData.codigo_cotizacion}.pdf`);

    doc.pipe(res);

    // 1. Membrete institucional
    doc.fillColor('#1E3A8A').fontSize(16).text('BURGOS & GUTIÉRREZ S.A.C.', { bold: true });
    doc.fillColor('#4B5563').fontSize(9).text('Comercio Mayorista y Minorista de Bienes de Consumo');
    doc.text('RUC: 20481235671 | Trujillo - La Libertad - Perú');
    doc.text('Contacto: contacto@burgosygutierrez.com | Tel: 944-XXXXXX');
    doc.moveDown(0.8);

    // 2. Título de la cotización
    doc.fillColor('#000000').fontSize(14).text(`COTIZACIÓN N.° ${quoteData.codigo_cotizacion}`, { align: 'right', bold: true });
    doc.fontSize(9).text(`Fecha de Emisión: ${new Date(quoteData.fecha_emision).toLocaleDateString('es-PE')}`, { align: 'right' });
    doc.text(`Tarifa Aplicada: ${quoteData.tipo_tarifa}`, { align: 'right', bold: true });
    doc.moveDown(1);

    // 3. Cuadro de Datos del Cliente
    doc.rect(40, doc.y, 515, 60).fillAndStroke('#F3F4F6', '#D1D5DB');
    const startY = doc.y + 8;
    doc.fillColor('#111827').fontSize(9).text(`Cliente: ${quoteData.razon_social}`, 50, startY, { bold: true });
    doc.text(`Documento (RUC/DNI): ${quoteData.numero_documento}`, 50, startY + 14);
    doc.text(`Dirección: ${quoteData.direccion || 'Trujillo'}`, 50, startY + 28);
    doc.text(`Vendedor Asignado: ${quoteData.vendedor}`, 320, startY + 14);
    doc.moveDown(3);

    // 4. Tabla de Ítems
    const tableTop = doc.y + 15;
    doc.rect(40, tableTop, 515, 20).fill('#1E3A8A');
    doc.fillColor('#FFFFFF').fontSize(9)
      .text('Código', 45, tableTop + 5, { bold: true })
      .text('Descripción del Producto', 110, tableTop + 5, { bold: true })
      .text('Cant.', 330, tableTop + 5, { bold: true })
      .text('P. Unit (S/)', 390, tableTop + 5, { bold: true })
      .text('Subtotal (S/)', 470, tableTop + 5, { bold: true });

    let currentY = tableTop + 24;
    doc.fillColor('#000000').fontSize(8.5);

    quoteData.items.forEach((item, index) => {
      const bgColor = index % 2 === 0 ? '#FFFFFF' : '#F9FAFB';
      doc.rect(40, currentY - 4, 515, 18).fill(bgColor);

      doc.fillColor('#1F2937')
        .text(item.codigo, 45, currentY)
        .text(item.nombre, 110, currentY, { width: 210, ellipsis: true })
        .text(item.cantidad.toString(), 330, currentY)
        .text(parseFloat(item.precio_unitario).toFixed(2), 390, currentY)
        .text(parseFloat(item.subtotal_linea).toFixed(2), 470, currentY);

      currentY += 18;
    });

    // 5. Totales
    doc.moveDown(2);
    const totalsY = currentY + 15;
    doc.fontSize(9).fillColor('#000000');
    doc.text(`Subtotal: S/ ${parseFloat(quoteData.subtotal).toFixed(2)}`, 410, totalsY, { align: 'right' });
    doc.text(`I.G.V. (18%): S/ ${parseFloat(quoteData.igv).toFixed(2)}`, 410, totalsY + 14, { align: 'right' });
    doc.fontSize(11).fillColor('#1E3A8A').text(`TOTAL GENERAL: S/ ${parseFloat(quoteData.total).toFixed(2)}`, 380, totalsY + 30, { align: 'right', bold: true });

    // 6. Pie de página y condiciones
    doc.fontSize(8).fillColor('#6B7280');
    doc.text('Condiciones comerciales: Validez de cotización: 7 días calendario. Sujeto a disponibilidad de inventario.', 40, 750, { align: 'center' });
    doc.text('Gracias por preferir a BURGOS & GUTIÉRREZ S.A.C.', 40, 762, { align: 'center', bold: true });

    doc.end();
  }
}

module.exports = QuotePdfService;

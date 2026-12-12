const ExcelJS = require('exceljs');

class ExcelReportService {
  static async generateInventoryExcel(products, res) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventario General');

    // Estilos de encabezado
    worksheet.mergeCells('A1:G1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = 'BURGOS & GUTIÉRREZ S.A.C. - REPORTE DE INVENTARIO Y STOCK';
    titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(1).height = 30;

    // Fila de Cabeceras
    worksheet.getRow(3).values = [
      'Código',
      'Descripción del Producto',
      'Categoría',
      'Stock Actual',
      'Stock Mínimo',
      'Precio Minorista (S/)',
      'Precio Mayorista (S/)'
    ];
    worksheet.getRow(3).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3B82F6' } };
    worksheet.getRow(3).height = 22;

    // Llenar datos
    products.forEach((p, index) => {
      const row = worksheet.addRow([
        p.codigo,
        p.nombre,
        p.nombre_categoria,
        p.stock_actual,
        p.stock_minimo,
        parseFloat(p.precio_minorista),
        parseFloat(p.precio_mayorista)
      ]);

      // Alerta visual si stock <= mínimo
      if (p.stock_actual <= p.stock_minimo) {
        row.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
        row.getCell(4).font = { bold: true, color: { argb: 'FFB91C1C' } };
      }
    });

    // Formato de moneda
    worksheet.getColumn(6).numFmt = '"S/" #,##0.00';
    worksheet.getColumn(7).numFmt = '"S/" #,##0.00';

    // Autoajustar ancho de columnas
    worksheet.columns.forEach(col => {
      col.width = 20;
    });
    worksheet.getColumn(2).width = 40;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=Reporte_Inventario_Burgos.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  }
}

module.exports = ExcelReportService;

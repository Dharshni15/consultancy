import { Router } from 'express';
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import Report from '../models/Report.js';
import { generateSalesSummaryWorkbook, saveWorkbookAndRecord } from '../utils/excel.js';

const router = Router();

router.get('/sample-excel', async (req, res) => {
  try {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Sales Summary');

    ws.columns = [
      { header: 'Date', key: 'date', width: 18 },
      { header: 'Invoice No', key: 'invoice', width: 16 },
      { header: 'Customer', key: 'customer', width: 24 },
      { header: 'Items', key: 'items', width: 8 },
      { header: 'Subtotal', key: 'subtotal', width: 12 },
      { header: 'Tax', key: 'tax', width: 10 },
      { header: 'Discount', key: 'discount', width: 12 },
      { header: 'Grand Total', key: 'total', width: 14 },
      { header: 'Payment Method', key: 'method', width: 16 }
    ];

    // Sample rows (replace with DB query results later)
    const rows = [
      { date: new Date().toISOString().slice(0, 10), invoice: 'INV-0001', customer: 'Walk-in', items: 3, subtotal: 1200, tax: 216, discount: 0, total: 1416, method: 'Cash' },
      { date: new Date().toISOString().slice(0, 10), invoice: 'INV-0002', customer: 'John Doe', items: 2, subtotal: 800, tax: 144, discount: 50, total: 894, method: 'Card' }
    ];

    ws.addRows(rows);

    // Totals footer
    const subtotalSum = rows.reduce((a, r) => a + r.subtotal, 0);
    const taxSum = rows.reduce((a, r) => a + r.tax, 0);
    const discountSum = rows.reduce((a, r) => a + r.discount, 0);
    const totalSum = rows.reduce((a, r) => a + r.total, 0);

    const footerRow = ws.addRow({ date: 'TOTALS', subtotal: subtotalSum, tax: taxSum, discount: discountSum, total: totalSum });
    footerRow.font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="sample-report-${new Date().toISOString().slice(0,10)}.xlsx"`);

    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Excel export error:', err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// Generate Sales Summary report and save file
router.post('/sales-summary', async (req, res) => {
  try {
    const { from, to } = req.body || {};
    const wb = await generateSalesSummaryWorkbook({ from, to });
    const rec = await saveWorkbookAndRecord({ wb, type: 'SALES_SUMMARY', title: `Sales Summary ${from || ''} - ${to || ''}`.trim() });
    res.status(201).json(rec);
  } catch (err) {
    console.error('Generate sales summary error:', err);
    res.status(500).json({ error: 'Failed to generate sales summary' });
  }
});

// List saved reports
router.get('/', async (req, res) => {
  try {
    const { type, limit = 50 } = req.query;
    const filter = type ? { type } : {};
    const items = await Report.find(filter).sort({ createdAt: -1 }).limit(Number(limit));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to list reports' });
  }
});

// Download saved report by id
router.get('/:id/download', async (req, res) => {
  try {
    const r = await Report.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Report not found' });
    if (!fs.existsSync(r.filePath)) return res.status(404).json({ error: 'File not found on disk' });
    res.setHeader('Content-Type', r.mime || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${r.fileName}"`);
    fs.createReadStream(r.filePath).pipe(res);
  } catch (err) {
    console.error('Download report error:', err);
    res.status(500).json({ error: 'Failed to download report' });
  }
});

export default router;

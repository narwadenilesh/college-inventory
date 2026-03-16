import Report from '../models/Report.js';
import Inventory from '../models/Inventory.js';
import Lab from '../models/Lab.js';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

/**
 * Get budget report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getBudgetReport = async (req, res) => {
  try {
    const report = await Report.findOne({ type: 'budget' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Get usage report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUsageReport = async (req, res) => {
  try {
    const report = await Report.findOne({ type: 'usage' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Generate inventory report in PDF format
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const generateInventoryPDF = async (req, res) => {
  try {
    // Get query parameters for filtering
    const { lab, status, startDate, endDate } = req.query;
    
    // Build query
    const query = {};
    if (lab) query.lab = lab;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.purchaseDate = {};
      if (startDate) query.purchaseDate.$gte = new Date(startDate);
      if (endDate) query.purchaseDate.$lte = new Date(endDate);
    }
    
    // Fetch inventory items with filters
    const items = await Inventory.find(query)
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    
    // Create PDF document
    const doc = new PDFDocument();
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=inventory-report-${Date.now()}.pdf`);
    
    // Pipe PDF to response
    doc.pipe(res);
    
    // Add content to PDF
    doc.fontSize(20).text('Inventory Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated on: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    
    // Add filters information
    doc.fontSize(14).text('Filters Applied:');
    doc.fontSize(10).text(`Lab: ${lab ? lab : 'All'}`);
    doc.fontSize(10).text(`Status: ${status ? status : 'All'}`);
    doc.fontSize(10).text(`Date Range: ${startDate ? startDate : 'Any'} to ${endDate ? endDate : 'Any'}`);
    doc.moveDown();
    
    // Add table header
    const startX = 50;
    let startY = doc.y + 10;
    const rowHeight = 20;
    const colWidths = [150, 80, 100, 80, 90];
    
    doc.fontSize(10).text('Name', startX, startY);
    doc.text('Type', startX + colWidths[0], startY);
    doc.text('Lab', startX + colWidths[0] + colWidths[1], startY);
    doc.text('Status', startX + colWidths[0] + colWidths[1] + colWidths[2], startY);
    doc.text('Purchase Date', startX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3], startY);
    
    startY += rowHeight;
    
    // Add items
    items.forEach(item => {
      // Check if we need a new page
      if (startY > doc.page.height - 50) {
        doc.addPage();
        startY = 50;
      }
      
      doc.fontSize(8).text(item.name, startX, startY, { width: colWidths[0] - 5 });
      doc.text(item.type, startX + colWidths[0], startY);
      doc.text(item.lab.name, startX + colWidths[0] + colWidths[1], startY);
      doc.text(item.status, startX + colWidths[0] + colWidths[1] + colWidths[2], startY);
      doc.text(new Date(item.purchaseDate).toLocaleDateString(), 
        startX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3], startY);
      
      startY += rowHeight;
    });
    
    // Add summary
    doc.moveDown();
    doc.fontSize(12).text(`Total Items: ${items.length}`);
    
    // Finalize PDF
    doc.end();
  } catch (err) {
    console.error('Error generating PDF report:', err);
    res.status(500).json({ error: 'Failed to generate PDF report' });
  }
};

/**
 * Generate inventory report in Excel format
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const generateInventoryExcel = async (req, res) => {
  try {
    // Get query parameters for filtering
    const { lab, status, startDate, endDate } = req.query;
    
    // Build query
    const query = {};
    if (lab) query.lab = lab;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.purchaseDate = {};
      if (startDate) query.purchaseDate.$gte = new Date(startDate);
      if (endDate) query.purchaseDate.$lte = new Date(endDate);
    }
    
    // Fetch inventory items with filters
    const items = await Inventory.find(query)
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    
    // Create Excel workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventory');
    
    // Define columns
    worksheet.columns = [
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Type', key: 'type', width: 15 },
      { header: 'Lab', key: 'lab', width: 20 },
      { header: 'Department', key: 'department', width: 25 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Serial Number', key: 'serialNumber', width: 20 },
      { header: 'Purchase Date', key: 'purchaseDate', width: 15 },
      { header: 'Price', key: 'price', width: 15 },
      { header: 'Vendor', key: 'vendor', width: 20 },
      { header: 'Added By', key: 'addedBy', width: 20 }
    ];
    
    // Style header row
    worksheet.getRow(1).font = { bold: true };
    
    // Add data
    items.forEach(item => {
      worksheet.addRow({
        name: item.name,
        type: item.type,
        lab: item.lab?.name || 'Unknown',
        department: item.lab?.department || 'Unknown',
        status: item.status,
        serialNumber: item.serialNumber || '',
        purchaseDate: item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString() : '',
        price: item.price,
        vendor: item.vendor || '',
        addedBy: item.addedBy?.name || 'Unknown'
      });
    });
    
    // Add filters
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: 10 }
    };
    
    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=inventory-report-${Date.now()}.xlsx`);
    
    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Error generating Excel report:', err);
    res.status(500).json({ error: 'Failed to generate Excel report' });
  }
};

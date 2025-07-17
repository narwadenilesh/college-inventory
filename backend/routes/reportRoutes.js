const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { generateInventoryPDF, generateInventoryExcel } = require('../controllers/reportController');

// Generate inventory report in PDF format
router.get('/inventory/pdf', auth, generateInventoryPDF);

// Generate inventory report in Excel format
router.get('/inventory/excel', auth, generateInventoryExcel);

module.exports = router;

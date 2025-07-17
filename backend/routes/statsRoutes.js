// routes/statsRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const statsController = require('../controllers/statsController');

// Get dashboard stats for a specific lab
router.get('/lab/:labId', auth, statsController.getLabDashboardStats);

// Keep the placeholder route for testing purposes
router.get('/', auth, (req, res) => {
  res.json({ message: "Stats routes are working" });
});

module.exports = router;
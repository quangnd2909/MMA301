const express = require('express');
const router = express.Router();
const { 
  getMonthlyImportStats, 
  getSpecificMonthImportStats, 
  getYearlyImportStats,
  getBestSellingProductsByMonth
} = require('../controllers/statisticsController');
const { protect } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(protect);

// Routes for import statistics
router.get('/imports/monthly', getMonthlyImportStats);
router.get('/imports/monthly/:year/:month', getSpecificMonthImportStats);
router.get('/imports/yearly/:year', getYearlyImportStats);

// Routes for sales statistics
router.get('/bestsellers/:year/:month', getBestSellingProductsByMonth);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { 
  createCategory, 
  getCategories,
  getCategoryById
} = require('../controllers/categoryController');

// Public routes
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Protected routes - only shop owners can create categories
router.post('/', protect, authorize('shop_owner'), createCategory);

module.exports = router;

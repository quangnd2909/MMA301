const express = require('express');
const { 
  createShop, 
  getShops, 
  getShopById, 
  updateShop, 
  deleteShop 
} = require('../controllers/shopController');

// Assuming there's an auth middleware that adds req.user
const { protect } = require('../middleware/auth');

const router = express.Router();

router
  .route('/')
  .get(getShops)
  .post(protect, createShop);

router
  .route('/:id')
  .get(getShopById)
  .put(protect, updateShop)
  .delete(protect, deleteShop);

module.exports = router;

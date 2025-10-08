const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  addFavorite,
  removeFavorite,
  getFavorites,
  checkFavorite
} = require('../controllers/favoriteController');

// All favorite routes require authentication
router.use(protect);

router.route('/')
  .post(addFavorite)
  .get(getFavorites);

router.route('/:productId')
  .delete(removeFavorite);

router.route('/:productId/check')
  .get(checkFavorite);

module.exports = router;

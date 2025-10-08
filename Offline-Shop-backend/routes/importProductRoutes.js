const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createImportProduct,
  getImportProducts,
  getImportProductById,
  getImportsByProduct,
  updateImportProduct,
  deleteImportProduct
} = require('../controllers/importProductController');

// All import product routes require shop owner authentication
router.use(protect, authorize('shop_owner'));

router.route('/')
  .post(createImportProduct)
  .get(getImportProducts);

router.route('/:id')
  .get(getImportProductById)
  .put(updateImportProduct)
  .delete(deleteImportProduct);

router.route('/product/:productId')
  .get(getImportsByProduct);

module.exports = router;

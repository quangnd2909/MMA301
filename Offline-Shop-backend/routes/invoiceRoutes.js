const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createInvoice,
  getInvoices,
  getInvoiceById,
  generateQRPayment,
  deleteInvoice,
} = require('../controllers/invoiceController');

router.route('/')
  .post(protect, authorize('shop_owner'), createInvoice)
  .get(protect, getInvoices);

router.route('/:id')
  .get(protect, getInvoiceById)
  .delete(protect, authorize('shop_owner'), deleteInvoice);

router.route('/:id/generate-qr')
  .get(protect, authorize('shop_owner'), generateQRPayment);

module.exports = router;

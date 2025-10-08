const mongoose = require('mongoose');
const User = require('./User');
const Product = require('./Product');
const Shop = require('./Shop');

const invoiceItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: Product,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  pricePerUnit: {
    type: Number,
    required: true
  },
  total: {
    type: Number
  }
});

const invoiceSchema = new mongoose.Schema({
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: Shop,
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: User,
    required: false
  },
  items: [invoiceItemSchema],
  total: {
    type: Number,
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'qr_code', 'other'],
    default: 'cash'
  },
  paymentReference: String,
  qrPaymentCode: String,
  notes: String,
}, { timestamps: true });

invoiceSchema.pre('save', function(next) {
  this.total = this.items.reduce((acc, item) => acc + (item.quantity * item.pricePerUnit), 0);
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);

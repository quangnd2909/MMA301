const mongoose = require('mongoose');
const Product = require('./Product');

const importProductSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: Product,
      required: [true, 'Please specify the product']
    },
    importDate: {
      type: Date,
      default: Date.now
    },
    quantity: {
      type: Number,
      required: [true, 'Please specify import quantity'],
      min: [1, 'Quantity must be at least 1']
    },
    pricePerUnit: {
      type: Number,
      required: [true, 'Please specify price per unit'],
      min: [1, 'Price per unit must be at least 1']
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ImportProduct', importProductSchema);


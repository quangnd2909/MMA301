const mongoose = require("mongoose");
const Category = require("./Category");
const Shop = require("./Shop");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add product name"],
      trim: true,
      maxlength: [100, "Product name cannot be more than 100 characters"],
    },
    barcode: {
      type: String,
      required: [true, "Please add a barcode"],
    },
    description: {
      type: String,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: Category,
      required: true,
    },
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: Shop,
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: [true, "Please add selling price"],
      min: [0, "Selling price cannot be less than 0"],
    },
    currentStock: {
      type: Number,
      default: 0,
      min: [0, "Stock quantity cannot be less than 0"],
      required: [true, "Please add stock quantity"],
    },
    image: {
      type: String,
      default: "no-photo.jpg",
    }
  },
  { timestamps: true }
);

// Add compound index to make barcode and shop combination unique
productSchema.index({ barcode: 1, shop: 1 }, { unique: true });

module.exports = mongoose.model("Product", productSchema);

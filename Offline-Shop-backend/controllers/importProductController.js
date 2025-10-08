const ImportProduct = require('../models/ImportProduct');
const Product = require('../models/Product');

// @desc    Create a new import product record
// @route   POST /api/imports
// @access  Private/ShopOwner
exports.createImportProduct = async (req, res) => {
  try {
    const { product, quantity, pricePerUnit } = req.body;

    // Check if product exists
    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check if the product belongs to the shop owner
    if (productExists.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to import this product'
      });
    }

    // Create import record
    const importProduct = await ImportProduct.create({
      product,
      quantity,
      pricePerUnit,
    });

    // Update product stock
    productExists.currentStock += quantity;
    await productExists.save();

    res.status(201).json({
      success: true,
      data: importProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all import product records
// @route   GET /api/imports
// @access  Private/ShopOwner
exports.getImportProducts = async (req, res) => {
  try {
    // Find products that belong to the shop
    const shopProducts = await Product.find({ shop: req.shop._id }).select('_id');
    const shopProductIds = shopProducts.map(product => product._id);

    // Find imports for those products
    const importProducts = await ImportProduct.find({
      product: { $in: shopProductIds }
    }).populate('product', 'name barcode');

    res.status(200).json({
      success: true,
      count: importProducts.length,
      data: importProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get import product by ID
// @route   GET /api/imports/:id
// @access  Private/ShopOwner
exports.getImportProductById = async (req, res) => {
  try {
    const importProduct = await ImportProduct.findById(req.params.id)
      .populate('product', 'name barcode sellingPrice');

    if (!importProduct) {
      return res.status(404).json({
        success: false,
        error: 'Import record not found'
      });
    }

    // Check if the product belongs to the shop owner
    const product = await Product.findById(importProduct.product._id);
    if (product.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this import record'
      });
    }

    res.status(200).json({
      success: true,
      data: importProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get imports by product ID
// @route   GET /api/imports/product/:productId
// @access  Private/ShopOwner
exports.getImportsByProduct = async (req, res) => {
  try {
    const productId = req.params.productId;
    
    // Check if product exists and belongs to the shop owner
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    if (product.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this product\'s imports'
      });
    }

    const importProducts = await ImportProduct.find({ product: productId })
      .sort({ importDate: -1 });

    res.status(200).json({
      success: true,
      count: importProducts.length,
      data: importProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update import product
// @route   PUT /api/imports/:id
// @access  Private/ShopOwner
exports.updateImportProduct = async (req, res) => {
  try {
    let importProduct = await ImportProduct.findById(req.params.id);

    if (!importProduct) {
      return res.status(404).json({
        success: false,
        error: 'Import record not found'
      });
    }

    // Check if the product belongs to the shop owner
    const product = await Product.findById(importProduct.product);
    if (product.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this import record'
      });
    }

    // Calculate the change in quantity
    const oldQuantity = importProduct.quantity;
    const newQuantity = req.body.quantity || oldQuantity;
    const quantityDifference = newQuantity - oldQuantity;

    // Update import record
    importProduct = await ImportProduct.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Update product stock if quantity changed
    if (quantityDifference !== 0) {
      product.currentStock += quantityDifference;
      await product.save();
    }

    res.status(200).json({
      success: true,
      data: importProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete import product
// @route   DELETE /api/imports/:id
// @access  Private/ShopOwner
exports.deleteImportProduct = async (req, res) => {
  try {
    const importProduct = await ImportProduct.findById(req.params.id);

    if (!importProduct) {
      return res.status(404).json({
        success: false,
        error: 'Import record not found'
      });
    }

    // Check if the product belongs to the shop owner
    const product = await Product.findById(importProduct.product);
    if (!product || product.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this import record'
      });
    }

    // Update product stock
    product.currentStock -= importProduct.quantity;
    if (product.currentStock < 0) {
      product.currentStock = 0; // Ensure stock doesn't go negative
    }
    await product.save();

    await importProduct.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

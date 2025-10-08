const Favorite = require('../models/Favorite');
const Product = require('../models/Product');

// @desc    Add a product to favorites
// @route   POST /api/favorites
// @access  Private
exports.addFavorite = async (req, res) => {
  try {
    const { productId } = req.body;
    
    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    // Check if user already has a favorites list
    let favorite = await Favorite.findOne({ user: req.user._id });
    
    if (favorite) {
      // Check if product is already in favorites
      if (favorite.product.includes(productId)) {
        return res.status(400).json({
          success: false,
          error: 'Product already in favorites'
        });
      }
      
      // Add to existing favorites
      favorite.product.push(productId);
      await favorite.save();
    } else {
      // Create new favorites list
      favorite = await Favorite.create({
        user: req.user._id,
        product: [productId]
      });
    }
    
    res.status(200).json({
      success: true,
      data: favorite
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove a product from favorites
// @route   DELETE /api/favorites/:productId
// @access  Private
exports.removeFavorite = async (req, res) => {
  try {
    const productId = req.params.productId;
    
    // Find user's favorite list
    const favorite = await Favorite.findOne({ user: req.user._id });
    
    if (!favorite) {
      return res.status(404).json({
        success: false,
        error: 'Favorites list not found'
      });
    }
    
    // Check if product is in favorites
    if (!favorite.product.includes(productId)) {
      return res.status(400).json({
        success: false,
        error: 'Product not in favorites'
      });
    }
    
    // Remove from favorites
    favorite.product = favorite.product.filter(
      id => id.toString() !== productId
    );
    
    await favorite.save();
    
    res.status(200).json({
      success: true,
      data: favorite
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get user's favorites
// @route   GET /api/favorites
// @access  Private
exports.getFavorites = async (req, res) => {
  try {
    // Find user's favorite list and populate product details
    const favorite = await Favorite.findOne({ user: req.user._id })
      .populate({
        path: 'product',
        select: 'name description sellingPrice image barcode',
        populate: {
          path: 'category',
          select: 'name'
        }
      });
    
    if (!favorite) {
      return res.status(200).json({
        success: true,
        data: { user: req.user._id, product: [] }
      });
    }
    
    res.status(200).json({
      success: true,
      count: favorite.product.length,
      data: favorite
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Check if a product is in user's favorites
// @route   GET /api/favorites/:productId/check
// @access  Private
exports.checkFavorite = async (req, res) => {
  try {
    const productId = req.params.productId;
    
    // Find user's favorite list
    const favorite = await Favorite.findOne({ user: req.user._id });
    
    // If no favorites or product not in favorites
    if (!favorite || !favorite.product.includes(productId)) {
      return res.status(200).json({
        success: true,
        isFavorite: false
      });
    }
    
    res.status(200).json({
      success: true,
      isFavorite: true
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

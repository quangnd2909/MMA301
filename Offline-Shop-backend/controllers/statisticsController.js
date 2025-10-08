const ImportProduct = require('../models/ImportProduct');
const Product = require('../models/Product');
const mongoose = require('mongoose');

// @desc    Get monthly import statistics for shop owner
// @route   GET /api/statistics/imports/monthly
// @access  Private/ShopOwner
exports.getMonthlyImportStats = async (req, res) => {
  try {
    const shopId = req.shop._id;

    // Find products that belong to the shop
    const shopProducts = await Product.find({ shop: shopId }).select('_id');
    const shopProductIds = shopProducts.map(product => product._id);

    // Aggregate import data by month
    const monthlyStats = await ImportProduct.aggregate([
      {
        $match: {
          product: { $in: shopProductIds }
        }
      },
      {
        $lookup: {
          from: 'products', // The collection name in MongoDB
          localField: 'product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      {
        $unwind: '$productInfo'
      },
      {
        $project: {
          month: { $month: '$importDate' },
          year: { $year: '$importDate' },
          quantity: 1,
          totalCost: { $multiply: ['$quantity', '$pricePerUnit'] },
          productName: '$productInfo.name'
        }
      },
      {
        $group: {
          _id: {
            year: '$year',
            month: '$month'
          },
          totalQuantity: { $sum: '$quantity' },
          totalCost: { $sum: '$totalCost' },
          products: {
            $push: {
              productName: '$productName',
              quantity: '$quantity',
              cost: '$totalCost'
            }
          }
        }
      },
      {
        $sort: {
          '_id.year': -1,
          '_id.month': -1
        }
      }
    ]);

    // Format the response
    const formattedStats = monthlyStats.map(stat => ({
      year: stat._id.year,
      month: stat._id.month,
      totalQuantity: stat.totalQuantity,
      totalCost: stat.totalCost,
      products: stat.products
    }));

    res.status(200).json({
      success: true,
      count: formattedStats.length,
      data: formattedStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get import statistics for a specific month and year
// @route   GET /api/statistics/imports/monthly/:year/:month
// @access  Private/ShopOwner
exports.getSpecificMonthImportStats = async (req, res) => {
  try {
    const shopId = req.shop._id;
    const { year, month } = req.params;

    // Validate input
    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    
    if (isNaN(yearNum) || isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year or month format'
      });
    }

    // Find products that belong to the shop
    const shopProducts = await Product.find({ shop: shopId }).select('_id');
    const shopProductIds = shopProducts.map(product => product._id);

    // Get the start and end date for the month
    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0);

    // Aggregate import data for the specific month
    const monthStats = await ImportProduct.aggregate([
      {
        $match: {
          product: { $in: shopProductIds },
          importDate: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      {
        $unwind: '$productInfo'
      },
      {
        $project: {
          quantity: 1,
          pricePerUnit: 1,
          totalCost: { $multiply: ['$quantity', '$pricePerUnit'] },
          productName: '$productInfo.name',
          importDate: 1
        }
      },
      {
        $group: {
          _id: '$product',
          productName: { $first: '$productName' },
          totalQuantity: { $sum: '$quantity' },
          totalCost: { $sum: '$totalCost' },
          imports: {
            $push: {
              date: '$importDate',
              quantity: '$quantity',
              pricePerUnit: '$pricePerUnit',
              cost: '$totalCost'
            }
          }
        }
      }
    ]);

    // Calculate the overall totals
    const totalQuantity = monthStats.reduce((sum, item) => sum + item.totalQuantity, 0);
    const totalCost = monthStats.reduce((sum, item) => sum + item.totalCost, 0);

    res.status(200).json({
      success: true,
      data: {
        year: yearNum,
        month: monthNum,
        totalQuantity,
        totalCost,
        products: monthStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get yearly import statistics summary
// @route   GET /api/statistics/imports/yearly/:year
// @access  Private/ShopOwner
exports.getYearlyImportStats = async (req, res) => {
  try {
    const shopId = req.shop._id;
    const { year } = req.params;
    const yearNum = parseInt(year);
    
    if (isNaN(yearNum)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year format'
      });
    }

    // Find products that belong to the shop
    const shopProducts = await Product.find({ shop: shopId }).select('_id');
    const shopProductIds = shopProducts.map(product => product._id);

    // Get the start and end date for the year
    const startDate = new Date(yearNum, 0, 1);
    const endDate = new Date(yearNum, 11, 31);

    // Aggregate import data by month for the specified year
    const yearlyStats = await ImportProduct.aggregate([
      {
        $match: {
          product: { $in: shopProductIds },
          importDate: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      {
        $project: {
          month: { $month: '$importDate' },
          quantity: 1,
          totalCost: { $multiply: ['$quantity', '$pricePerUnit'] }
        }
      },
      {
        $group: {
          _id: '$month',
          totalQuantity: { $sum: '$quantity' },
          totalCost: { $sum: '$totalCost' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Format the result with all 12 months (including zeros for months with no data)
    const formattedStats = Array.from({ length: 12 }, (_, i) => {
      const monthData = yearlyStats.find(stat => stat._id === i + 1);
      return {
        month: i + 1,
        totalQuantity: monthData ? monthData.totalQuantity : 0,
        totalCost: monthData ? monthData.totalCost : 0
      };
    });

    // Calculate yearly totals
    const yearlyTotal = {
      totalQuantity: formattedStats.reduce((sum, item) => sum + item.totalQuantity, 0),
      totalCost: formattedStats.reduce((sum, item) => sum + item.totalCost, 0)
    };

    res.status(200).json({
      success: true,
      data: {
        year: yearNum,
        monthlySummary: formattedStats,
        yearlyTotal
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get best selling products for a specific month
// @route   GET /api/statistics/bestsellers/:year/:month
// @access  Private/ShopOwner
exports.getBestSellingProductsByMonth = async (req, res) => {
  try {
    const shopId = req.shop._id;
    const { year, month } = req.params;

    // Validate input
    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    
    if (isNaN(yearNum) || isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year or month format'
      });
    }

    // Get the start and end date for the month
    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59);

    // Aggregate best-selling products from invoices
    const Invoice = require('../models/Invoice');
    const bestSellers = await Invoice.aggregate([
      // Match invoices from the specified shop and date range
      {
        $match: {
          shop: new mongoose.Types.ObjectId(shopId), // <-- Fixed: properly create new ObjectId instance
          createdAt: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      // Unwind items array to work with individual items
      { $unwind: '$items' },
      // Group by product and calculate total quantity sold
      {
        $group: {
          _id: '$items.product',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.total' },
          averagePrice: { $avg: '$items.pricePerUnit' },
          salesCount: { $sum: 1 }
        }
      },
      // Look up product details
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      // Unwind product details
      { 
        $unwind: {
          path: '$productDetails',
          preserveNullAndEmptyArrays: true
        }
      },
      // Project needed fields
      {
        $project: {
          _id: 1,
          productName: '$productDetails.name',
          barcode: '$productDetails.barcode',
          category: '$productDetails.category',
          image: '$productDetails.image',
          totalQuantity: 1,
          totalRevenue: 1,
          averagePrice: 1,
          salesCount: 1
        }
      },
      // Look up category details
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryDetails'
        }
      },
      // Unwind category details if exists
      {
        $unwind: {
          path: '$categoryDetails',
          preserveNullAndEmptyArrays: true
        }
      },
      // Final projection with category name
      {
        $project: {
          _id: 1,
          productName: 1,
          barcode: 1,
          image: 1,
          categoryName: '$categoryDetails.name',
          totalQuantity: 1,
          totalRevenue: 1,
          averagePrice: 1,
          salesCount: 1
        }
      },
      // Sort by total quantity sold (descending)
      { $sort: { totalQuantity: -1 } },
      // Limit to top 10 products
      { $limit: 10 }
    ]);

    // Calculate totals
    const totalSold = bestSellers.reduce((sum, product) => sum + product.totalQuantity, 0);
    const totalRevenue = bestSellers.reduce((sum, product) => sum + product.totalRevenue, 0);

    res.status(200).json({
      success: true,
      count: bestSellers.length,
      data: {
        year: yearNum,
        month: monthNum,
        totalSold,
        totalRevenue,
        products: bestSellers
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

const Invoice = require('../models/Invoice');
const Product = require('../models/Product');
const crypto = require('crypto');

// @desc    Create a new invoice
// @route   POST /api/invoices
// @access  Private/ShopOwner
exports.createInvoice = async (req, res) => {
  try {
    const { items, customer, paymentMethod, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please add at least one item to the invoice'
      });
    }

    // Calculate totals
    const processedItems = [];

    // Process each item to ensure validity and calculate totals
    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          error: `Product not found for item with id ${item.product}`
        });
      }

      // Check if stock is sufficient
      if (product.currentStock < item.quantity) {
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for ${product.name}. Available: ${product.currentStock}`
        });
      }

      const itemTotal = item.quantity * product.sellingPrice;

      processedItems.push({
        product: product._id,
        quantity: item.quantity,
        pricePerUnit: product.sellingPrice,
        total: itemTotal
      });
    }

    // Create the invoice
    const invoice = await Invoice.create({
      shop: req.shop._id,
      customer,
      items: processedItems,
      paymentMethod: paymentMethod || 'cash',
      notes
    });

    // Update inventory and create logs for each product
    for (const item of processedItems) {
      const product = await Product.findById(item.product);
      
      // Update product stock
      product.currentStock -= item.quantity;
      await product.save();
    }

    res.status(201).json({
      success: true,
      data: invoice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private
exports.getInvoices = async (req, res) => {
  try {
    // If shop owner, get only their shop's invoices
    // const filter = req.user.role === 'shop_owner' 
    //   ? { shop: req.shop._id } 
    //   : { customer: req.user._id };
    
    const invoices = await Invoice.find( {shop: req.shop._id} )
      .sort({ createdAt: -1 })
      .populate('customer', 'name');
    
    res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get invoice by ID
// @route   GET /api/invoices/:id
// @access  Private
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate({
        path: 'items.product',
        select: 'name barcode image'
      })
      .populate('customer', 'name email phone');
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }
    
    // Check if user has permission to view this invoice
    if (
      req.user.role !== 'shop_owner' && 
      invoice.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this invoice'
      });
    }
    
    res.status(200).json({
      success: true,
      data: invoice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Generate QR code for payment
// @route   GET /api/invoices/:id/generate-qr
// @access  Private/ShopOwner
exports.generateQRPayment = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }
    
    // Check if user owns the shop associated with this invoice
    if (invoice.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to generate QR code for this invoice'
      });
    }
    
    // Generate a unique payment code
    const paymentCode = crypto.randomBytes(16).toString('hex');
    
    // Create QR code payload
    const qrPayload = JSON.stringify({
      invoiceId: invoice._id,
      amount: invoice.total,
      paymentCode: paymentCode,
      timestamp: new Date().toISOString()
    });
    
    // Update invoice with payment code
    invoice.qrPaymentCode = paymentCode;
    await invoice.save();
    
    res.status(200).json({
      success: true,
      data: {
        paymentCode,
        qrPayload,
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private/ShopOwner
exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }
    
    // Check if user owns the shop associated with this invoice
    if (invoice.shop.toString() !== req.shop._id.toString()) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this invoice'
      });
    }
    
    await invoice.deleteOne();
    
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

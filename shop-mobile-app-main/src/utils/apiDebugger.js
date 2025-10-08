/**
 * API Debug helper functions
 */

export const validateInvoiceData = (invoiceData) => {
  const validationErrors = [];
  
  // Check customer
  if (!invoiceData.customer || typeof invoiceData.customer !== 'string') {
    validationErrors.push('Customer ID is required and must be a string');
  }
  
  // Check items array
  if (!Array.isArray(invoiceData.items) || invoiceData.items.length === 0) {
    validationErrors.push('Items must be a non-empty array');
  } else {
    // Check each item
    invoiceData.items.forEach((item, index) => {
      if (!item.product || typeof item.product !== 'string') {
        validationErrors.push(`Item #${index+1}: Product ID is required and must be a string`);
      }
      
      if (isNaN(item.quantity) || item.quantity <= 0) {
        validationErrors.push(`Item #${index+1}: Quantity must be a positive number`);
      }
    });
  }
  
  // Check payment method
  if (!['cash', 'card', 'bank_transfer'].includes(invoiceData.paymentMethod)) {
    validationErrors.push('Payment method must be cash, card, or bank_transfer');
  }
  
  return {
    isValid: validationErrors.length === 0,
    errors: validationErrors
  };
};

export const formatInvoiceRequestData = (invoiceData) => {
  // Ensure quantity is a number, not a string
  const formattedItems = invoiceData.items.map(item => ({
    product: item.product,
    quantity: Number(item.quantity)
  }));
  
  return {
    items: formattedItems,
    customer: invoiceData.customer,
    paymentMethod: invoiceData.paymentMethod,
    notes: invoiceData.notes || ''
  };
};

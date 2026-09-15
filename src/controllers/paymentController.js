const paymentService = require("../services/paymentService");
const orderService = require("../services/orderService");
const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// INITIALIZE PAYMENT
// ============================================
exports.initializePayment = asyncHandler(async (req, res) => {
  const customerId = req.user._id;
  const { delivery } = req.body;

  // 1. Prepare checkout (validate cart, stock, create snapshots)
  const checkoutData = await orderService.prepareCheckout(customerId, delivery);

  // 2. Initialize payment with Paystack + create pending Payment record
  const paymentData = await paymentService.initializePayment({
    customerId,
    email: req.user.email,
    amountInNaira: checkoutData.totalAmount,
    checkoutData, // items, subtotal, deliveryFee, delivery, etc.
  });

  return success(res, 200, "Payment initialized successfully", paymentData);
});

// ============================================
// VERIFY PAYMENT
// ============================================
exports.verifyPayment = asyncHandler(async (req, res) => {
  const { reference } = req.params;
  const customerId = req.user._id;

  const result = await paymentService.verifyPayment({
    reference,
    customerId,
  });

  return success(res, 200, "Payment verified successfully", result);
});

// ============================================
// GET PAYMENT BY REFERENCE
// ============================================
exports.getPayment = asyncHandler(async (req, res) => {
  const { reference } = req.params;

  const payment = await paymentService.getPaymentByReference(reference);

  return success(res, 200, "Payment retrieved successfully", payment);
});
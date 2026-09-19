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

  const checkoutData =
    await orderService.prepareCheckout(
      customerId,
      delivery
    );

  const paymentData =
    await paymentService.initializePayment({
      customerId,
      email: req.user.email,
      amountInNaira: checkoutData.totalAmount,
      checkoutData,
    });

  return success(
    res,
    200,
    "Payment initialized successfully",
    paymentData
  );
});

// ============================================
// VERIFY PAYMENT
// ============================================

exports.verifyPayment = asyncHandler(async (req, res) => {
  const { reference } = req.params;
  const customerId = req.user._id;

  const result =
    await paymentService.verifyPayment({
      reference,
      customerId,
    });

  return success(
    res,
    200,
    "Payment verified successfully",
    result
  );
});

// ============================================
// CUSTOMER: GET PAYMENT BY REFERENCE
// ============================================

exports.getPayment = asyncHandler(async (req, res) => {
  const { reference } = req.params;
  const customerId = req.user._id;

  const payment =
    await paymentService.getPaymentByReference(
      reference,
      customerId
    );

  return success(
    res,
    200,
    "Payment retrieved successfully",
    payment
  );
});

// ============================================
// ADMIN: GET ALL PAYMENTS
// ============================================

exports.getAllPayments = asyncHandler(async (req, res) => {
  const payments =
    await paymentService.getAllPayments();

  return success(
    res,
    200,
    "Payments retrieved successfully",
    payments
  );
});

// ============================================
// ADMIN: GET SINGLE PAYMENT
// ============================================

exports.getPaymentById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const payment =
    await paymentService.getPaymentById(id);

  return success(
    res,
    200,
    "Payment retrieved successfully",
    payment
  );
});
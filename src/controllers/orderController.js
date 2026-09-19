const orderService = require("../services/orderService");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// PREPARE CHECKOUT
// ============================================

exports.prepareCheckout = asyncHandler(async (req, res) => {
  const customerId = req.user._id;
  const { delivery } = req.body;

  const checkoutData = await orderService.prepareCheckout(
    customerId,
    delivery
  );

  return success(
    res,
    200,
    "Checkout prepared successfully",
    checkoutData
  );
});

// ============================================
// ADMIN: GET ALL ORDERS
// ============================================

exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getAllOrders();

  return success(
    res,
    200,
    "Orders retrieved successfully",
    orders
  );
});

// ============================================
// ADMIN: GET SINGLE ORDER
// ============================================

exports.getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await orderService.getOrderById(id);

  return success(
    res,
    200,
    "Order retrieved successfully",
    order
  );
});
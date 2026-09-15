const orderService = require("../services/orderService");
const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

exports.prepareCheckout = asyncHandler(async (req, res) => {
  const customerId = req.user._id;   // better to use _id
  const { delivery } = req.body;

  const checkoutData = await orderService.prepareCheckout(
    customerId,
    delivery
  );

  return success(res, 200, "Checkout prepared successfully", checkoutData);
});
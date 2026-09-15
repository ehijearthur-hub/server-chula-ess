const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const orderController = require("../controllers/orderController");
const { validateCheckout } = require("../validators/orderValidator");

router.use(protect);

router.post(
  "/checkout",
  validateCheckout,
  orderController.prepareCheckout
);

module.exports = router;
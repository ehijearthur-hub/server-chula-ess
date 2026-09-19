const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const orderController = require("../controllers/orderController");

const { validateCheckout } = require("../validators/orderValidator");

router.use(protect);

// ============================================
// CUSTOMER
// ============================================

// Prepare checkout
router.post(
  "/checkout",
  validateCheckout,
  orderController.prepareCheckout
);

// ============================================
// ADMIN
// ============================================

// Get all orders
router.get(
  "/admin",
  requireAdmin,
  orderController.getAllOrders
);

// Get single order
router.get(
  "/admin/:id",
  requireAdmin,
  orderController.getOrderById
);

module.exports = router;
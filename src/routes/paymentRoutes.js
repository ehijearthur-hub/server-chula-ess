const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const paymentController = require("../controllers/paymentController");

router.use(protect);

// ============================================
// ADMIN
// ============================================

// Get all payments
router.get(
  "/admin",
  requireAdmin,
  paymentController.getAllPayments
);

// Get single payment
router.get(
  "/admin/:id",
  requireAdmin,
  paymentController.getPaymentById
);

// ============================================
// CUSTOMER
// ============================================

// Initialize payment
router.post(
  "/initialize",
  paymentController.initializePayment
);

// Verify payment
router.get(
  "/verify/:reference",
  paymentController.verifyPayment
);

// Get payment by reference
router.get(
  "/:reference",
  paymentController.getPayment
);

module.exports = router;
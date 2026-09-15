const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const paymentController = require("../controllers/paymentController");

router.use(protect);

// Initialize payment
router.post("/initialize", paymentController.initializePayment);

// Verify payment
router.get("/verify/:reference", paymentController.verifyPayment);

// Get payment by reference
router.get("/:reference", paymentController.getPayment);

module.exports = router;
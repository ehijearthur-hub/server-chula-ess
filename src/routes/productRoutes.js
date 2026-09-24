const express = require("express");

const router = express.Router();

const productController = require("../controllers/productController");

const upload = require("../middleware/uploadMiddleware");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

// ========================================
// PUBLIC PRODUCT ROUTES
// ========================================

// Get all available products
// - isAvailable = true
// - is_deleted = false
// - stock > 0
router.get(
  "/",
  productController.getProducts
);

// ========================================
// ADMIN PRODUCT READ ROUTES
// ========================================

// Get ALL products
// Includes:
// - Available
// - Out of stock
// - Archived
router.get(
  "/admin",
  protect,
  requireAdmin,
  productController.getAdminProducts
);

// Get ONE product
// Includes:
// - Available
// - Out of stock
// - Archived
router.get(
  "/admin/:productId",
  protect,
  requireAdmin,
  productController.getAdminProductById
);

// ========================================
// PUBLIC SINGLE PRODUCT
// ========================================

// Get one available product
router.get(
  "/:productId",
  productController.getProductById
);

// ========================================
// ADMIN PRODUCT WRITE ROUTES
// ========================================

// Create new wig/product
router.post(
  "/",
  protect,
  requireAdmin,
  upload.array("media", 6),
  productController.createProduct
);

// Update existing wig/product
// New images are appended to existing images
router.patch(
  "/:productId",
  protect,
  requireAdmin,
  upload.array("media", 6),
  productController.updateProduct
);

// Archive/deactivate product
router.delete(
  "/:productId",
  protect,
  requireAdmin,
  productController.deleteProduct
);

module.exports = router;
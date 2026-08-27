const express = require('express');

const router = express.Router();

const productController = require('../controllers/productController');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');

// ===============================
// PUBLIC PRODUCT ROUTES
// ===============================

// Get all available wigs/products
router.get('/', productController.getProducts);

// Get a single wig/product by ID
router.get('/:productId', productController.getProductById);


// ===============================
// ADMIN PRODUCT ROUTES
// ===============================

// Create/upload a new wig/product
router.post(
  '/',
  protect,
  requireAdmin,
  upload.array('media', 10),
  productController.createProduct
);

// Update an existing wig/product
router.patch(
  '/:id',
  protect,
  requireAdmin,
  upload.array('media', 10),
  productController.updateProduct
);

// Delete/remove a wig/product
router.delete(
  '/:id',
  protect,
  requireAdmin,
  productController.deleteProduct
);

module.exports = router;
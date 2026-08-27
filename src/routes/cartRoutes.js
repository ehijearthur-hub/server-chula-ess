const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const cartController = require('../controllers/cartController');

router.use(protect); // Apply authentication middleware to all cart routes

router.get('/', cartController.getCart); // Get the authenticated customer's cart

router.post('/', cartController.addToCart); // Add a product to the cart

router.patch('/:productId', cartController.updateCartItem); // Update the quantity of a product in the cart

router.delete('/:productId', cartController.removeCartItem); // Remove a product from the cart

router.delete('/', cartController.clearCart); // Clear the cart

module.exports = router;
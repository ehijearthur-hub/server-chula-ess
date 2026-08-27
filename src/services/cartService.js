// services/cart.service.js

const Cart = require('../models/Cart');
const Product = require('../models/Product');
// const AppError = require('../utils/appError'); // optional custom error class

// Get customer's cart
exports.getCart = async (customerId) => {
  const cart = await Cart.findOne({ customer: customerId }).populate('items.product');
  if (!cart) {
    return { items: [] };
  }
  return cart;
};

// Add product to cart
exports.addToCart = async (customerId, productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  if (quantity > product.stock) {
    throw new AppError('Requested quantity exceeds available stock', 400);
  }

  let cart = await Cart.findOne({ customer: customerId });
  if (!cart) {
    cart = new Cart({ customer: customerId, items: [] });
  }

  const existingItem = cart.items.find(item => item.product.toString() === productId);
  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (newQuantity > product.stock) {
      throw new AppError('Requested quantity exceeds available stock', 400);
    }
    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  return cart.populate('items.product');
};

// Update product quantity in cart
exports.updateCartItem = async (customerId, productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  if (quantity > product.stock) {
    throw new AppError('Requested quantity exceeds available stock', 400);
  }

  const cart = await Cart.findOne({ customer: customerId });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = cart.items.find(i => i.product.toString() === productId);
  if (!item) throw new AppError('Product not in cart', 404);

  item.quantity = quantity;
  await cart.save();
  return cart.populate('items.product');
};

// Remove product from cart
exports.removeCartItem = async (customerId, productId) => {
  const cart = await Cart.findOne({ customer: customerId });
  if (!cart) throw new AppError('Cart not found', 404);

  cart.items = cart.items.filter(i => i.product.toString() !== productId);
  await cart.save();
  return cart.populate('items.product');
};

// Clear cart
exports.clearCart = async (customerId) => {
  const cart = await Cart.findOne({ customer: customerId });
  if (!cart) return;

  cart.items = [];
  await cart.save();
};

// Calculate cart totals
exports.calculateTotals = async (customerId) => {
  const cart = await Cart.findOne({ customer: customerId }).populate('items.product');
  if (!cart) throw new AppError('Cart not found', 404);

  const total = cart.items.reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  return { total, items: cart.items };
};

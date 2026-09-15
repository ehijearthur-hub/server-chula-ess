const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ============================================
// GET CUSTOMER'S CART
// ============================================
exports.getCart = async (customerId) => {
  const cart = await Cart.findOne({
    customer: customerId,
  }).populate("items.product");

  if (!cart) {
    return { items: [] };
  }

  return cart;
};

// ============================================
// ADD PRODUCT TO CART
// ============================================
exports.addToCart = async (customerId, productId, quantity) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  if (quantity > product.stock) {
    throw new Error("Requested quantity exceeds available stock");
  }

  let cart = await Cart.findOne({
    customer: customerId,
  });

  if (!cart) {
    cart = new Cart({
      customer: customerId,
      items: [],
    });
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > product.stock) {
      throw new Error("Requested quantity exceeds available stock");
    }

    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      product: productId,
      quantity,
    });
  }

  await cart.save();
  return cart.populate("items.product");
};

// ============================================
// UPDATE PRODUCT QUANTITY IN CART
// ============================================
exports.updateCartItem = async (customerId, productId, quantity) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  if (quantity > product.stock) {
    throw new Error("Requested quantity exceeds available stock");
  }

  const cart = await Cart.findOne({
    customer: customerId,
  });

  if (!cart) {
    throw new Error("Cart not found");
  }

  const item = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (!item) {
    throw new Error("Product not in cart");
  }

  item.quantity = quantity;
  await cart.save();

  return cart.populate("items.product");
};

// ============================================
// REMOVE PRODUCT FROM CART
// ============================================
exports.removeCartItem = async (customerId, productId) => {
  const cart = await Cart.findOne({
    customer: customerId,
  });

  if (!cart) {
    throw new Error("Cart not found");
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();
  return cart.populate("items.product");
};

// ============================================
// CLEAR CART
// ============================================
exports.clearCart = async (customerId) => {
  const cart = await Cart.findOne({
    customer: customerId,
  });

  if (!cart) {
    return;
  }

  cart.items = [];
  await cart.save();
};

// ============================================
// CALCULATE CART TOTALS
// ============================================
exports.calculateTotals = async (customerId) => {
  const cart = await Cart.findOne({
    customer: customerId,
  }).populate("items.product");

  if (!cart) {
    throw new Error("Cart not found");
  }

  const total = cart.items.reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  return {
    total,
    items: cart.items,
  };
};
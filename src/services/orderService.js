const Cart = require("../models/Cart");
const Product = require("../models/Product");

exports.prepareCheckout = async (customerId, delivery) => {
  // 1. Validate delivery object
  if (!delivery || !delivery.fullname || !delivery.phoneNumber || 
      !delivery.address || !delivery.city || !delivery.state) {
    throw new Error("Complete delivery information is required");
  }

  // 2. Get the customer's cart
  const cart = await Cart.findOne({ customer: customerId });
  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const orderItems = [];

  // 3. Check every product in the cart
  for (const cartItem of cart.items) {
    const product = await Product.findById(cartItem.product);

    if (!product) {
      throw new Error("One or more products in the cart no longer exist");
    }

    if (!product.isAvailable || product.is_deleted) {
      throw new Error(
        `Product "${product.product_name}" is no longer available`
      );
    }

    if (cartItem.quantity > product.stock) {
      throw new Error(
        `Insufficient stock for "${product.product_name}". Available: ${product.stock}`
      );
    }

    const itemSubtotal = product.price * cartItem.quantity;

    orderItems.push({
      product: product._id,
      productName: product.product_name,
      price: product.price,
      quantity: cartItem.quantity,
      subtotal: itemSubtotal,
    });
  }

  // 4. Calculate totals
  const subtotal = orderItems.reduce((total, item) => total + item.subtotal, 0);
  const deliveryFee = 0;
  const totalAmount = subtotal + deliveryFee;

  // 5. Return checkout data
  return {
    items: orderItems,
    subtotal,
    deliveryFee,
    totalAmount,
    delivery,
  };
};
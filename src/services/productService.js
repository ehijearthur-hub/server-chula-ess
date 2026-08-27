// services/product.service.js

const Product = require('../models/Product');
// const AppError = require('../utils/appError'); // optional custom error class
// const cloudinaryService = require('../services/cloudinary.service'); // for media uploads

// Get all products
exports.getProducts = async () => {
  return await Product.find({ isActive: true });
};

// Get product by ID
exports.getProductById = async (productId) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new AppError('Product not found', 404);
  return product;
};

// Create new product
exports.createProduct = async (productData, file) => {
  if (file) {
    const uploadResult = await cloudinaryService.upload(file);
    productData.mediaUrl = uploadResult.secure_url;
  }

  if (productData.stock < 0) throw new AppError('Stock cannot be negative', 400);

  const product = new Product(productData);
  await product.save();
  return product;
};

// Update product info
exports.updateProduct = async (productId, updateData, file) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  if (file) {
    const uploadResult = await cloudinaryService.upload(file);
    updateData.mediaUrl = uploadResult.secure_url;
  }

  if (updateData.stock !== undefined && updateData.stock < 0) {
    throw new AppError('Stock cannot be negative', 400);
  }

  Object.assign(product, updateData);
  await product.save();
  return product;
};

// Update price
exports.updatePrice = async (productId, newPrice) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  product.price = newPrice;
  await product.save();
  return product;
};

// Update stock
exports.updateStock = async (productId, newStock) => {
  if (newStock < 0) throw new AppError('Stock cannot be negative', 400);

  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  product.stock = newStock;
  await product.save();
  return product;
};

// Delete/deactivate product
exports.deleteProduct = async (productId) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  product.isActive = false; // soft delete
  await product.save();
};

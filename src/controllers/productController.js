// controllers/product.controller.js

const productService = require('../services/productService');

// PUBLIC: Get all available wigs/products
exports.getProducts = async (req, res, next) => {
  try {
    const products = await productService.getProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
};

// PUBLIC: Get a single wig/product by ID
exports.getProductById = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await productService.getProductById(productId);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// ADMIN: Create/upload a new wig/product
exports.createProduct = async (req, res, next) => {
  try {
    const productData = req.body;
    const file = req.file; // handled by upload middleware if present
    const newProduct = await productService.createProduct(productData, file);
    res.status(201).json(newProduct);
  } catch (error) {
    next(error);
  }
};

// ADMIN: Update an existing wig/product
exports.updateProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const updateData = req.body;
    const file = req.file; // optional new media upload
    const updatedProduct = await productService.updateProduct(productId, updateData, file);
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

// ADMIN: Delete/remove or deactivate a wig/product
exports.deleteProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    await productService.deleteProduct(productId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const productService = require("../services/productService");

// ========================================
// PUBLIC: GET ALL AVAILABLE PRODUCTS
// ========================================

exports.getProducts = async (req, res, next) => {
  try {
    const products = await productService.getProducts();

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// ========================================
// PUBLIC: GET SINGLE AVAILABLE PRODUCT
// ========================================

exports.getProductById = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product =
      await productService.getProductById(productId);

    res.json(product);
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: GET ALL PRODUCTS
// Includes out-of-stock and archived
// ========================================

exports.getAdminProducts = async (
  req,
  res,
  next
) => {
  try {
    const products =
      await productService.getAdminProducts();

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: GET SINGLE PRODUCT
// Includes out-of-stock and archived
// ========================================

exports.getAdminProductById = async (
  req,
  res,
  next
) => {
  try {
    const { productId } = req.params;

    const product =
      await productService.getAdminProductById(
        productId
      );

    res.json(product);
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: CREATE NEW PRODUCT
// ========================================

exports.createProduct = async (req, res, next) => {
  try {
    const productData = req.body;
    const files = req.files;

    const newProduct =
      await productService.createProduct(
        productData,
        files
      );

    res.status(201).json(newProduct);
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: UPDATE PRODUCT
// ========================================

exports.updateProduct = async (
  req,
  res,
  next
) => {
  try {
    const { productId } = req.params;

    const updateData = req.body;
    const files = req.files;

    const updatedProduct =
      await productService.updateProduct(
        productId,
        updateData,
        files
      );

    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: DELETE / ARCHIVE PRODUCT
// ========================================

exports.deleteProduct = async (
  req,
  res,
  next
) => {
  try {
    const { productId } = req.params;

    await productService.deleteProduct(productId);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
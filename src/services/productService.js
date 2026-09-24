const mongoose = require("mongoose");

const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");

// ========================================
// CLOUDINARY IMAGE UPLOAD HELPER
// ========================================

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "chula-essence/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    uploadStream.end(file.buffer);
  });
};

// ========================================
// CLOUDINARY IMAGE DELETE HELPER
// ========================================

const deleteFromCloudinary = async (imageId) => {
  if (!imageId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(imageId);
  } catch (error) {
    console.error(
      `Failed to delete Cloudinary image ${imageId}:`,
      error.message
    );
  }
};

// ========================================
// GET ALL AVAILABLE PRODUCTS
// CUSTOMER
// ========================================

exports.getProducts = async () => {
  return Product.find({
    isAvailable: true,
    is_deleted: false,
    stock: { $gt: 0 },
  }).sort({
    createdAt: -1,
  });
};

// ========================================
// ADMIN: GET ALL PRODUCTS
// Includes:
// - Available products
// - Out-of-stock products
// - Archived/deleted products
// ========================================

exports.getAdminProducts = async () => {
  return Product.find().sort({
    createdAt: -1,
  });
};

// ========================================
// GET SINGLE PRODUCT
// CUSTOMER
// Only available products with stock
// ========================================

exports.getProductById = async (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new Error("Invalid product ID");
  }

  const product = await Product.findOne({
    _id: productId,
    isAvailable: true,
    is_deleted: false,
    stock: { $gt: 0 },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// ========================================
// ADMIN: GET SINGLE PRODUCT
// Includes out-of-stock and archived products
// ========================================

exports.getAdminProductById = async (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new Error("Invalid product ID");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// ========================================
// CREATE NEW PRODUCT
// ========================================

exports.createProduct = async (productData, files) => {
  // Validate stock
  if (
    productData.stock !== undefined &&
    Number(productData.stock) < 0
  ) {
    throw new Error("Stock cannot be negative");
  }

  // At least one image is required
  if (!files || files.length === 0) {
    throw new Error("At least one product image is required");
  }

  // Upload all images to Cloudinary
  const uploadedImages = await Promise.all(
    files.map((file) => uploadToCloudinary(file))
  );

  // Convert Cloudinary results into database format
  const images = uploadedImages.map((image) => ({
    url: image.secure_url,
    image_id: image.public_id,
  }));

  // First image becomes the main image
  const mainImage = images[0];

  const isAvailable =
    productData.isAvailable === undefined
      ? true
      : productData.isAvailable === true ||
        productData.isAvailable === "true";

  const product = new Product({
    product_name: productData.product_name,
    description: productData.description,
    price: Number(productData.price),
    category: productData.category,

    // Main image
    image: mainImage.url,
    image_id: mainImage.image_id,

    // All images
    images,

    stock:
      productData.stock !== undefined
        ? Number(productData.stock)
        : 0,

    isAvailable,

    rating:
      productData.rating !== undefined
        ? Number(productData.rating)
        : 0,
  });

  try {
    await product.save();
  } catch (error) {
    // If MongoDB save fails, remove uploaded images
    // from Cloudinary.
    await Promise.all(
      images.map((image) =>
        deleteFromCloudinary(image.image_id)
      )
    );

    throw error;
  }

  return product;
};

// ========================================
// UPDATE PRODUCT
// ========================================

exports.updateProduct = async (
  productId,
  updateData,
  files
) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new Error("Invalid product ID");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  // ========================================
  // VALIDATE STOCK
  // ========================================

  if (
    updateData.stock !== undefined &&
    Number(updateData.stock) < 0
  ) {
    throw new Error("Stock cannot be negative");
  }

  // ========================================
  // UPDATE NORMAL PRODUCT FIELDS
  // ========================================

  if (updateData.product_name !== undefined) {
    product.product_name = updateData.product_name;
  }

  if (updateData.description !== undefined) {
    product.description = updateData.description;
  }

  if (updateData.price !== undefined) {
    product.price = Number(updateData.price);
  }

  if (updateData.category !== undefined) {
    product.category = updateData.category;
  }

  if (updateData.stock !== undefined) {
    product.stock = Number(updateData.stock);
  }

  if (updateData.isAvailable !== undefined) {
    product.isAvailable =
      updateData.isAvailable === true ||
      updateData.isAvailable === "true";
  }

  if (updateData.rating !== undefined) {
    product.rating = Number(updateData.rating);
  }

  // ========================================
  // ADD NEW IMAGES
  // Existing images remain
  // New images are appended
  // ========================================

  if (files && files.length > 0) {
    // Upload new images
    const uploadedImages = await Promise.all(
      files.map((file) => uploadToCloudinary(file))
    );

    // Convert Cloudinary response
    const newImages = uploadedImages.map((image) => ({
      url: image.secure_url,
      image_id: image.public_id,
    }));

    // Keep existing images and add new ones
    product.images = [
      ...(product.images || []),
      ...newImages,
    ];

    // Keep the existing main image.
    // Only create one if it doesn't already exist.
    if (!product.image && newImages.length > 0) {
      product.image = newImages[0].url;
      product.image_id = newImages[0].image_id;
    }

    try {
      await product.save();
    } catch (error) {
      // If MongoDB save fails, delete only the
      // newly uploaded Cloudinary images.
      await Promise.all(
        newImages.map((image) =>
          deleteFromCloudinary(image.image_id)
        )
      );

      throw error;
    }

    return product;
  }

  // ========================================
  // SAVE NORMAL PRODUCT UPDATE
  // ========================================

  await product.save();

  return product;
};

// ========================================
// UPDATE PRICE
// ========================================

exports.updatePrice = async (
  productId,
  newPrice
) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new Error("Invalid product ID");
  }

  if (Number(newPrice) < 0) {
    throw new Error("Price cannot be negative");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  product.price = Number(newPrice);

  await product.save();

  return product;
};

// ========================================
// UPDATE STOCK
// ========================================

exports.updateStock = async (
  productId,
  newStock
) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new Error("Invalid product ID");
  }

  if (Number(newStock) < 0) {
    throw new Error("Stock cannot be negative");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  product.stock = Number(newStock);

  await product.save();

  return product;
};

// ========================================
// DELETE / ARCHIVE PRODUCT
// Soft delete
// ========================================

exports.deleteProduct = async (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new Error("Invalid product ID");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  product.is_deleted = true;
  product.isAvailable = false;

  await product.save();

  return product;
};
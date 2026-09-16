const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");

// Get all available products
exports.getProducts = async () => {
  return await Product.find({
    isAvailable: true,
    is_deleted: false,
  });
};

// Get product by ID
exports.getProductById = async (productId) => {
  const product = await Product.findOne({
    _id: productId,
    isAvailable: true,
    is_deleted: false,
  });

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// Create new product
exports.createProduct = async (productData, file) => {
  if (productData.stock < 0) {
    throw new Error("Stock cannot be negative");
  }

  let image = productData.image || null;
  let image_id = productData.image_id || null;

  // Upload image to Cloudinary if a file was provided
  if (file) {
    const uploadResult = await new Promise((resolve, reject) => {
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

    image = uploadResult.secure_url;
    image_id = uploadResult.public_id;
  }

  if (!image) {
    throw new Error("Product image is required");
  }

  const product = new Product({
    product_name: productData.product_name,
    description: productData.description,
    price: productData.price,
    category: productData.category,
    image,
    image_id,
    stock: productData.stock,
    isAvailable:
      productData.isAvailable !== undefined
        ? productData.isAvailable
        : true,
  });

  await product.save();

  return product;
};

// Update product info
exports.updateProduct = async (productId, updateData, file) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  if (
    updateData.stock !== undefined &&
    updateData.stock < 0
  ) {
    throw new Error("Stock cannot be negative");
  }

  // Upload a new image if provided
  if (file) {
    const uploadResult = await new Promise((resolve, reject) => {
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

    updateData.image = uploadResult.secure_url;
    updateData.image_id = uploadResult.public_id;
  }

  Object.assign(product, updateData);

  await product.save();

  return product;
};

// Update price
exports.updatePrice = async (productId, newPrice) => {
  if (newPrice < 0) {
    throw new Error("Price cannot be negative");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  product.price = newPrice;

  await product.save();

  return product;
};

// Update stock
exports.updateStock = async (productId, newStock) => {
  if (newStock < 0) {
    throw new Error("Stock cannot be negative");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  product.stock = newStock;

  await product.save();

  return product;
};

// Delete/deactivate product
exports.deleteProduct = async (productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  product.is_deleted = true;
  product.isAvailable = false;

  await product.save();
};
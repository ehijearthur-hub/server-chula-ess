const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    product_name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Product price cannot be negative"],
    },

    category: {
      type: String,
      trim: true,
    },

    // Main/first product image
    image: {
      type: String,
      required: [true, "Product image is required"],
    },

    // Cloudinary public_id for the main image
    image_id: {
      type: String,
      trim: true,
    },

    // All product images
    images: [
      {
        url: {
          type: String,
          required: true,
        },

        image_id: {
          type: String,
          trim: true,
        },
      },
    ],

    stock: {
      type: Number,
      required: [true, "Product stock is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    is_deleted: {
      type: Boolean,
      default: false,
    },

    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [5, "Rating cannot be greater than 5"],
    },
  },
  {
    collection: "products",
    timestamps: true,
  }
);

module.exports =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);
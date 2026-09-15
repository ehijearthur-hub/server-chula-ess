const dns = require("dns");

// Use Google's DNS servers
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

// Routes
const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const businessSettingsRoutes = require("./routes/businessSettingsRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const testimonialRoutes = require("./routes/testimonialRoutes");

// Middleware
const notFound = require("./middleware/notFoundMiddleware");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

app.use(helmet());
app.use(cors());

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Chula Essence API is running",
  });
});

// ============================================
// ROUTES
// ============================================

// Authentication
app.use("/api/auth", authRoutes);

// Services
app.use("/api/services", serviceRoutes);

// Availability
app.use("/api/availability", availabilityRoutes);

// Business Settings
app.use("/api/business-settings", businessSettingsRoutes);

// Bookings
app.use("/api/bookings", bookingRoutes);

// Products
app.use("/api/products", productRoutes);

// Cart
app.use("/api/cart", cartRoutes);

// Orders
app.use("/api/orders", orderRoutes);

// Payments
app.use("/api/payments", paymentRoutes);

// Testimonials
app.use("/api/testimonials", testimonialRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// Must come AFTER all routes
app.use(notFound);
app.use(errorHandler);

// ============================================
// EXPORT APP
// ============================================

module.exports = app;
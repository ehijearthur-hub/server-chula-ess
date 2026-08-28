const dns = require("dns");

// Use Google's DNS servers
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const businessSettingsRoutes = require("./routes/businessSettingsRoutes");
const testimonialRoutes = require("./routes/testimonialRoutes")

const notFound = require("./middleware/notFoundMiddleware");
const errorHandler = require("./middleware/errorMiddleware");

// Import the  router
const cartRoutes = require('./routes/cartRoutes');
const productRoutes = require('./routes/productRoutes')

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
app.use(
  "/api/business-settings",
  businessSettingsRoutes
);

// Bookings
app.use("/api/bookings", bookingRoutes);

// ============================================
// ERROR HANDLING
// ============================================

//Testimonial
app.use('/testimonials', testimonialRoutes);

// Must come AFTER all routes
app.use('/cart', cartRoutes);
app.use('/products', productRoutes);

app.use(notFound);

app.use(errorHandler);

// ============================================
// EXPORT APP
// ============================================

module.exports = app;
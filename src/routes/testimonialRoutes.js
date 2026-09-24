const express = require("express");

const router = express.Router();

const testimonialController = require("../controllers/testimonialController");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

// ========================================
// PUBLIC TESTIMONIAL ROUTES
// ========================================

// Get only approved and published testimonials
router.get(
  "/",
  testimonialController.getTestimonials
);

// Customer submits testimonial
router.post(
  "/",
  testimonialController.addTestimonial
);

// ========================================
// ADMIN TESTIMONIAL ROUTES
// ========================================

// Get all testimonials
// Includes pending, approved and rejected
router.get(
  "/admin",
  protect,
  requireAdmin,
  testimonialController.getAllTestimonials
);

// Get single testimonial
router.get(
  "/admin/:testimonialId",
  protect,
  requireAdmin,
  testimonialController.getTestimonialById
);

// Approve testimonial
router.patch(
  "/admin/:testimonialId/approve",
  protect,
  requireAdmin,
  testimonialController.approveTestimonial
);

// Reject testimonial
router.patch(
  "/admin/:testimonialId/reject",
  protect,
  requireAdmin,
  testimonialController.rejectTestimonial
);

// Delete testimonial
router.delete(
  "/admin/:testimonialId",
  protect,
  requireAdmin,
  testimonialController.deleteTestimonial
);

module.exports = router;
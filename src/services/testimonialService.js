const mongoose = require("mongoose");

const Testimonial = require("../models/Testimonial");

// ========================================
// PUBLIC: GET PUBLISHED TESTIMONIALS
// ========================================

exports.getPublishedTestimonials = async () => {
  return Testimonial.find({
    status: "approved",
    isPublished: true,
  }).sort({
    createdAt: -1,
  });
};

// ========================================
// CREATE NEW TESTIMONIAL
// ========================================

exports.addTestimonial = async ({
  name,
  feedback,
  rating,
}) => {
  const testimonial = new Testimonial({
    name,
    feedback,
    rating,
    status: "pending",
    isPublished: false,
  });

  await testimonial.save();

  return testimonial;
};

// ========================================
// ADMIN: GET ALL TESTIMONIALS
// Includes:
// - Pending
// - Approved
// - Rejected
// ========================================

exports.getAllTestimonials = async () => {
  return Testimonial.find().sort({
    createdAt: -1,
  });
};

// ========================================
// ADMIN: GET SINGLE TESTIMONIAL
// ========================================

exports.getTestimonialById = async (testimonialId) => {
  if (!mongoose.isValidObjectId(testimonialId)) {
    throw new Error("Invalid testimonial ID");
  }

  const testimonial =
    await Testimonial.findById(testimonialId);

  if (!testimonial) {
    throw new Error("Testimonial not found");
  }

  return testimonial;
};

// ========================================
// ADMIN: APPROVE TESTIMONIAL
// ========================================

exports.approveTestimonial = async (testimonialId) => {
  if (!mongoose.isValidObjectId(testimonialId)) {
    throw new Error("Invalid testimonial ID");
  }

  const testimonial =
    await Testimonial.findById(testimonialId);

  if (!testimonial) {
    throw new Error("Testimonial not found");
  }

  testimonial.status = "approved";
  testimonial.isPublished = true;
  testimonial.reviewedAt = new Date();

  await testimonial.save();

  return testimonial;
};

// ========================================
// ADMIN: REJECT TESTIMONIAL
// ========================================

exports.rejectTestimonial = async (testimonialId) => {
  if (!mongoose.isValidObjectId(testimonialId)) {
    throw new Error("Invalid testimonial ID");
  }

  const testimonial =
    await Testimonial.findById(testimonialId);

  if (!testimonial) {
    throw new Error("Testimonial not found");
  }

  testimonial.status = "rejected";
  testimonial.isPublished = false;
  testimonial.reviewedAt = new Date();

  await testimonial.save();

  return testimonial;
};

// ========================================
// ADMIN: DELETE TESTIMONIAL
// ========================================

exports.deleteTestimonial = async (testimonialId) => {
  if (!mongoose.isValidObjectId(testimonialId)) {
    throw new Error("Invalid testimonial ID");
  }

  const testimonial =
    await Testimonial.findById(testimonialId);

  if (!testimonial) {
    throw new Error("Testimonial not found");
  }

  await Testimonial.findByIdAndDelete(testimonialId);

  return testimonial;
};
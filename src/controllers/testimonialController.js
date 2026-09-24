const testimonialService = require("../services/testimonialService");

// ========================================
// PUBLIC: GET PUBLISHED TESTIMONIALS
// ========================================

exports.getTestimonials = async (
  req,
  res,
  next
) => {
  try {
    const testimonials =
      await testimonialService.getPublishedTestimonials();

    return res.status(200).json(testimonials);
  } catch (error) {
    next(error);
  }
};

// ========================================
// PUBLIC: ADD TESTIMONIAL
// ========================================

exports.addTestimonial = async (
  req,
  res,
  next
) => {
  try {
    const {
      name,
      feedback,
      rating,
    } = req.body;

    const testimonial =
      await testimonialService.addTestimonial({
        name,
        feedback,
        rating,
      });

    return res.status(201).json({
      success: true,
      message:
        "Testimonial submitted successfully and is awaiting review.",
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: GET ALL TESTIMONIALS
// ========================================

exports.getAllTestimonials = async (
  req,
  res,
  next
) => {
  try {
    const testimonials =
      await testimonialService.getAllTestimonials();

    return res.status(200).json({
      success: true,
      data: testimonials,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: GET SINGLE TESTIMONIAL
// ========================================

exports.getTestimonialById = async (
  req,
  res,
  next
) => {
  try {
    const { testimonialId } = req.params;

    const testimonial =
      await testimonialService.getTestimonialById(
        testimonialId
      );

    return res.status(200).json({
      success: true,
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: APPROVE TESTIMONIAL
// ========================================

exports.approveTestimonial = async (
  req,
  res,
  next
) => {
  try {
    const { testimonialId } = req.params;

    const testimonial =
      await testimonialService.approveTestimonial(
        testimonialId
      );

    return res.status(200).json({
      success: true,
      message: "Testimonial approved successfully.",
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: REJECT TESTIMONIAL
// ========================================

exports.rejectTestimonial = async (
  req,
  res,
  next
) => {
  try {
    const { testimonialId } = req.params;

    const testimonial =
      await testimonialService.rejectTestimonial(
        testimonialId
      );

    return res.status(200).json({
      success: true,
      message: "Testimonial rejected successfully.",
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// ADMIN: DELETE TESTIMONIAL
// ========================================

exports.deleteTestimonial = async (
  req,
  res,
  next
) => {
  try {
    const { testimonialId } = req.params;

    await testimonialService.deleteTestimonial(
      testimonialId
    );

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};
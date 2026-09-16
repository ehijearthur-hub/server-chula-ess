const Testimonial = require("../models/Testimonial");

// Get all testimonials
exports.getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find();
    return res.status(200).json(testimonials);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Add new testimonial
exports.addTestimonial = async (req, res) => {
  try {
    const { name, feedback, rating } = req.body;

    const testimonial = new Testimonial({ name, feedback, rating });
    await testimonial.save();

    return res.status(201).json(testimonial);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
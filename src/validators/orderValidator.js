const { body } = require("express-validator");

// ============================================
// CHECKOUT VALIDATOR
// ============================================
const validateCheckout = [
  body("delivery")
    .notEmpty()
    .withMessage("Delivery information is required")
    .isObject()
    .withMessage("Delivery must be an object"),

  body("delivery.fullname")
    .notEmpty()
    .withMessage("Full name is required")
    .trim(),

  body("delivery.phoneNumber")
    .notEmpty()
    .withMessage("Phone number is required")
    .trim(),

  body("delivery.address")
    .notEmpty()
    .withMessage("Address is required")
    .trim(),

  body("delivery.city")
    .notEmpty()
    .withMessage("City is required")
    .trim(),

  body("delivery.state")
    .notEmpty()
    .withMessage("State is required")
    .trim(),

  body("delivery.landmark")
    .optional()
    .trim()
    .isString()
    .withMessage("Landmark must be a string"),

  body("delivery.additionalInfo")
    .optional()
    .trim()
    .isString()
    .withMessage("Additional information must be a string"),
];

module.exports = {
  validateCheckout,
};
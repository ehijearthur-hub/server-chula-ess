const { body, param } = require("express-validator");

const { validate } = require("./authValidator");

// ============================================
// CREATE SERVICE VALIDATION
// ============================================

const createServiceValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Service name is required"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Service description is required"),

  body("price")
    .notEmpty()
    .withMessage("Service price is required")
    .isFloat({ min: 0 })
    .withMessage("Service price must be a non-negative number"),

  body("duration")
    .notEmpty()
    .withMessage("Service duration is required")
    .isInt({ min: 1 })
    .withMessage("Service duration must be at least 1 minute"),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Service category is required"),
];

// ============================================
// UPDATE SERVICE VALIDATION
// ============================================

const updateServiceValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid service ID"),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Service name cannot be empty"),

  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Service description cannot be empty"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Service price must be a non-negative number"),

  body("duration")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Service duration must be at least 1 minute"),

  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Service category cannot be empty"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean"),
];

// ============================================
// SERVICE ID VALIDATION
// ============================================

const serviceIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid service ID"),
];

module.exports = {
  validate,
  createServiceValidator,
  updateServiceValidator,
  serviceIdValidator,
};
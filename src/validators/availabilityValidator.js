const { body, param, query } = require("express-validator");

const { validate } = require("./authValidator");

// Time format: HH:mm (00:00 - 23:59)
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ============================================
// CREATE AVAILABILITY VALIDATOR
// ============================================

const createAvailabilityValidator = [
  body("date")
    .notEmpty()
    .withMessage("Availability date is required")
    .isISO8601()
    .withMessage("Availability date must be a valid date"),

  body("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .matches(timeRegex)
    .withMessage("Start time must be in HH:mm format"),

  body("endTime")
    .notEmpty()
    .withMessage("End time is required")
    .matches(timeRegex)
    .withMessage("End time must be in HH:mm format"),

  body("isAvailable")
    .optional()
    .isBoolean()
    .withMessage("isAvailable must be a boolean"),

  body("blockedPeriods")
    .optional()
    .isArray()
    .withMessage("blockedPeriods must be an array"),

  body("blockedPeriods.*.startTime")
    .optional()
    .matches(timeRegex)
    .withMessage(
      "Blocked period start time must be in HH:mm format"
    ),

  body("blockedPeriods.*.endTime")
    .optional()
    .matches(timeRegex)
    .withMessage(
      "Blocked period end time must be in HH:mm format"
    ),

  body("blockedPeriods.*.reason")
    .optional()
    .isString()
    .withMessage(
      "Blocked period reason must be a string"
    )
    .trim(),
];

// ============================================
// UPDATE AVAILABILITY VALIDATOR
// ============================================

const updateAvailabilityValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid availability ID"),

  body("date")
    .optional()
    .isISO8601()
    .withMessage("Availability date must be a valid date"),

  body("startTime")
    .optional()
    .matches(timeRegex)
    .withMessage("Start time must be in HH:mm format"),

  body("endTime")
    .optional()
    .matches(timeRegex)
    .withMessage("End time must be in HH:mm format"),

  body("isAvailable")
    .optional()
    .isBoolean()
    .withMessage("isAvailable must be a boolean"),

  body("blockedPeriods")
    .optional()
    .isArray()
    .withMessage("blockedPeriods must be an array"),

  body("blockedPeriods.*.startTime")
    .optional()
    .matches(timeRegex)
    .withMessage(
      "Blocked period start time must be in HH:mm format"
    ),

  body("blockedPeriods.*.endTime")
    .optional()
    .matches(timeRegex)
    .withMessage(
      "Blocked period end time must be in HH:mm format"
    ),

  body("blockedPeriods.*.reason")
    .optional()
    .isString()
    .withMessage(
      "Blocked period reason must be a string"
    )
    .trim(),
];

// ============================================
// AVAILABILITY ID VALIDATOR
// ============================================

const availabilityIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid availability ID"),
];

// ============================================
// CHECK SLOT VALIDATOR
// ============================================

const checkSlotValidator = [
  query("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Date must be a valid date"),

  query("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .matches(timeRegex)
    .withMessage(
      "Start time must be in HH:mm format"
    ),

  query("endTime")
    .notEmpty()
    .withMessage("End time is required")
    .matches(timeRegex)
    .withMessage(
      "End time must be in HH:mm format"
    ),
];

// ============================================
// EXPORTS
// ============================================

module.exports = {
  validate,
  createAvailabilityValidator,
  updateAvailabilityValidator,
  availabilityIdValidator,
  checkSlotValidator,
};
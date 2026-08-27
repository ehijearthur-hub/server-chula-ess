const { body, param } = require("express-validator");

// ============================================
// CONSTANTS
// ============================================

// Time format: HH:mm
// Examples:
// 09:00
// 10:30
// 23:59

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ============================================
// SERVICE LOCATION VALIDATION
// ============================================

const serviceLocationValidator = [
  body("serviceLocation")
    .if(body("serviceType").equals("Home"))
    .notEmpty()
    .withMessage(
      "Service location is required for Home Service"
    )
    .isObject()
    .withMessage(
      "Service location must be an object"
    ),

  body("serviceLocation.address")
    .if(body("serviceType").equals("Home"))
    .notEmpty()
    .withMessage(
      "Home Service address is required"
    )
    .trim(),

  body("serviceLocation.city")
    .if(body("serviceType").equals("Home"))
    .notEmpty()
    .withMessage(
      "Home Service city is required"
    )
    .trim(),

  body("serviceLocation.state")
    .if(body("serviceType").equals("Home"))
    .notEmpty()
    .withMessage(
      "Home Service state is required"
    )
    .trim(),

  body("serviceLocation.landmark")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Landmark must be a string"
    ),

  body("serviceLocation.additionalInfo")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Additional location information must be a string"
    ),

  body("serviceLocation.latitude")
    .optional()
    .isFloat({
      min: -90,
      max: 90,
    })
    .withMessage(
      "Latitude must be between -90 and 90"
    ),

  body("serviceLocation.longitude")
    .optional()
    .isFloat({
      min: -180,
      max: 180,
    })
    .withMessage(
      "Longitude must be between -180 and 180"
    ),
];

// ============================================
// CREATE BOOKING VALIDATOR
// ============================================

const createBookingValidator = [
  // ------------------------------------------
  // SERVICES
  // ------------------------------------------

  body("services")
    .notEmpty()
    .withMessage(
      "At least one service must be selected"
    )
    .isArray({ min: 1 })
    .withMessage(
      "Services must be an array containing at least one service"
    ),

  body("services.*")
    .isMongoId()
    .withMessage(
      "Each service ID must be a valid MongoDB ID"
    ),

  // ------------------------------------------
  // APPOINTMENT DATE
  // ------------------------------------------

  body("appointmentDate")
    .notEmpty()
    .withMessage(
      "Appointment date is required"
    )
    .isISO8601()
    .withMessage(
      "Appointment date must be a valid date"
    ),

  // ------------------------------------------
  // START TIME
  // ------------------------------------------

  body("startTime")
    .notEmpty()
    .withMessage(
      "Appointment start time is required"
    )
    .matches(TIME_REGEX)
    .withMessage(
      "Appointment start time must be in HH:mm format"
    ),

  // ------------------------------------------
  // SERVICE TYPE
  // ------------------------------------------

  body("serviceType")
    .notEmpty()
    .withMessage(
      "Service type is required"
    )
    .isIn(["Home", "Shop"])
    .withMessage(
      "Service type must be either Home or Shop"
    ),

  // ------------------------------------------
  // SERVICE LOCATION
  // ------------------------------------------

  ...serviceLocationValidator,

  // ------------------------------------------
  // ADDITIONAL DETAILS
  // ------------------------------------------

  body("additionalDetails")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Additional details must be a string"
    )
    .isLength({ max: 1000 })
    .withMessage(
      "Additional details cannot exceed 1000 characters"
    ),
];

// ============================================
// BOOKING ID VALIDATOR
// ============================================

const bookingIdValidator = [
  param("id")
    .isMongoId()
    .withMessage(
      "Invalid booking ID"
    ),
];

// ============================================
// CONFIRM BOOKING VALIDATOR
// ============================================

const confirmBookingValidator = [
  param("id")
    .isMongoId()
    .withMessage(
      "Invalid booking ID"
    ),

  body("adminNotes")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Admin notes must be a string"
    )
    .isLength({ max: 1000 })
    .withMessage(
      "Admin notes cannot exceed 1000 characters"
    ),
];

// ============================================
// RESCHEDULE BOOKING VALIDATOR
// ============================================

const rescheduleBookingValidator = [
  param("id")
    .isMongoId()
    .withMessage(
      "Invalid booking ID"
    ),

  body("appointmentDate")
    .notEmpty()
    .withMessage(
      "New appointment date is required"
    )
    .isISO8601()
    .withMessage(
      "New appointment date must be a valid date"
    ),

  body("startTime")
    .notEmpty()
    .withMessage(
      "New appointment start time is required"
    )
    .matches(TIME_REGEX)
    .withMessage(
      "New appointment start time must be in HH:mm format"
    ),

  body("adminNotes")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Admin notes must be a string"
    )
    .isLength({ max: 1000 })
    .withMessage(
      "Admin notes cannot exceed 1000 characters"
    ),
];

// ============================================
// CANCEL BOOKING VALIDATOR
// ============================================

const cancelBookingValidator = [
  param("id")
    .isMongoId()
    .withMessage(
      "Invalid booking ID"
    ),

  body("cancellationReason")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Cancellation reason must be a string"
    )
    .isLength({ max: 500 })
    .withMessage(
      "Cancellation reason cannot exceed 500 characters"
    ),

  body("adminNotes")
    .optional()
    .trim()
    .isString()
    .withMessage(
      "Admin notes must be a string"
    )
    .isLength({ max: 1000 })
    .withMessage(
      "Admin notes cannot exceed 1000 characters"
    ),
];

// ============================================
// EXPORTS
// ============================================

module.exports = {
  createBookingValidator,
  bookingIdValidator,
  confirmBookingValidator,
  rescheduleBookingValidator,
  cancelBookingValidator,
};
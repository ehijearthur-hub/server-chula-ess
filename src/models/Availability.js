const mongoose = require("mongoose");

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ============================================
// BLOCKED PERIOD SCHEMA
// ============================================

const blockedPeriodSchema = new mongoose.Schema(
  {
    startTime: {
      type: String,
      required: true,
      trim: true,
      match: [TIME_REGEX, "Start time must be in HH:mm format"],
    },

    endTime: {
      type: String,
      required: true,
      trim: true,
      match: [TIME_REGEX, "End time must be in HH:mm format"],
    },

    reason: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    // Prevent Mongoose from creating an _id
    // for every blocked period.
    _id: false,
  }
);

// ============================================
// AVAILABILITY SCHEMA
// ============================================

const availabilitySchema = new mongoose.Schema(
  {
    // Calendar date this availability applies to
    date: {
      type: Date,
      required: true,
    },

    // Normal working hours for the day
    startTime: {
      type: String,
      required: true,
      trim: true,
      match: [TIME_REGEX, "Start time must be in HH:mm format"],
    },

    endTime: {
      type: String,
      required: true,
      trim: true,
      match: [TIME_REGEX, "End time must be in HH:mm format"],
    },

    // Whether the business is available for bookings on this date
    isAvailable: {
      type: Boolean,
      default: true,
    },

    // Periods within the working hours
    // when appointments cannot be booked
    blockedPeriods: {
      type: [blockedPeriodSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// ============================================
// INDEX
// ============================================

// One availability configuration per date
availabilitySchema.index({ date: 1 }, { unique: true });

// ============================================
// VALIDATION
// ============================================

availabilitySchema.pre("validate", function () {
  // ============================================
  // VALIDATE WORKING HOURS
  // ============================================

  if (this.startTime && this.endTime) {
    if (this.startTime >= this.endTime) {
      throw new Error(
        "Availability start time must be earlier than end time"
      );
    }
  }

  // ============================================
  // VALIDATE BLOCKED PERIODS
  // ============================================

  for (const period of this.blockedPeriods || []) {
    // Blocked period must have a valid time range
    if (period.startTime >= period.endTime) {
      throw new Error(
        "Blocked period start time must be earlier than end time"
      );
    }

    // Blocked period must fall within working hours
    if (
      period.startTime < this.startTime ||
      period.endTime > this.endTime
    ) {
      throw new Error(
        "Blocked period must fall within the availability working hours"
      );
    }
  }

  // ============================================
  // PREVENT OVERLAPPING BLOCKED PERIODS
  // ============================================

  for (let i = 0; i < this.blockedPeriods.length; i++) {
    for (let j = i + 1; j < this.blockedPeriods.length; j++) {
      const first = this.blockedPeriods[i];
      const second = this.blockedPeriods[j];

      if (
        first.startTime < second.endTime &&
        first.endTime > second.startTime
      ) {
        throw new Error(
          "Blocked periods cannot overlap"
        );
      }
    }
  }
});

// ============================================
// EXPORT
// ============================================

module.exports = mongoose.model(
  "Availability",
  availabilitySchema
);
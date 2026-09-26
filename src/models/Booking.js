const mongoose = require("mongoose");

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ============================================
// LOCATION SNAPSHOT SCHEMA
// ============================================

const locationSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    landmark: {
      type: String,
      trim: true,
      default: null,
    },

    additionalInfo: {
      type: String,
      trim: true,
      default: null,
    },

    latitude: {
      type: Number,
      default: null,
    },

    longitude: {
      type: Number,
      default: null,
    },
  },
  {
    _id: false,
  }
);

// ============================================
// SERVICE PRICE SNAPSHOT SCHEMA
// ============================================

const servicePriceSnapshotSchema =
  new mongoose.Schema(
    {
      service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
      },

      name: {
        type: String,
        required: true,
        trim: true,
      },

      price: {
        type: Number,
        required: true,
        min: 0,
      },

      duration: {
        type: Number,
        required: true,
        min: 1,
      },
    },
    {
      _id: false,
    }
  );

// ============================================
// BOOKING SCHEMA
// ============================================

const bookingSchema = new mongoose.Schema(
  {
    // ============================================
    // CUSTOMER
    // ============================================

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ============================================
    // SERVICES
    // ============================================

    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
      },
    ],

    totalDuration: {
      type: Number,
      required: true,
      min: 1,
    },

    // ============================================
    // APPOINTMENT
    // ============================================

    appointmentDate: {
      type: Date,
      required: true,
      index: true,
    },

    startTime: {
      type: String,
      required: true,
      trim: true,
      match: [
        TIME_REGEX,
        "Start time must be in HH:mm format",
      ],
    },

    endTime: {
      type: String,
      required: true,
      trim: true,
      match: [
        TIME_REGEX,
        "End time must be in HH:mm format",
      ],
    },

    // ============================================
    // SERVICE TYPE
    // ============================================

    serviceType: {
      type: String,
      enum: ["Home", "Shop"],
      required: true,
    },

    // ============================================
    // SERVICE LOCATION
    // ============================================

    serviceLocation: {
      type: locationSchema,
      required: true,
    },

    // ============================================
    // CUSTOMER REQUIREMENTS
    // ============================================

    additionalDetails: {
      type: String,
      trim: true,
      default: null,
    },

    // ============================================
    // SERVICE PRICE SNAPSHOT
    // ============================================
    //
    // Stores the exact service prices used when
    // this booking was created.
    //
    // This protects historical booking prices
    // from future admin price changes.
    //
    // Example:
    //
    // Wig Installation → ₦25,000
    // Cluster Lashes   → ₦13,000
    //
    // These prices stay attached to the booking
    // even if the admin later changes the service
    // prices.
    // ============================================

    servicePriceBreakdown: {
      type: [servicePriceSnapshotSchema],
      default: [],
    },

    // ============================================
    // TOTAL BOOKING PRICE
    // ============================================

    totalPrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    // ============================================
    // BOOKING STATUS
    // ============================================

    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Rescheduled",
        "Cancelled",
        "Completed",
      ],
      default: "Pending",
      index: true,
    },

    // ============================================
    // RESCHEDULING
    // ============================================

    rescheduledFrom: {
      date: {
        type: Date,
        default: null,
      },

      startTime: {
        type: String,
        default: null,
      },

      endTime: {
        type: String,
        default: null,
      },
    },

    // ============================================
    // CANCELLATION
    // ============================================

    cancellationReason: {
      type: String,
      trim: true,
      default: null,
    },

    // ============================================
    // ADMIN NOTES
    // ============================================

    adminNotes: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ============================================
// INDEXES
// ============================================

// Customer bookings by date
bookingSchema.index({
  customer: 1,
  appointmentDate: 1,
});

// Appointment conflict checks
bookingSchema.index({
  appointmentDate: 1,
  startTime: 1,
  endTime: 1,
  status: 1,
});

// Admin booking filtering by state
bookingSchema.index({
  "serviceLocation.state": 1,
});

// ============================================
// VALIDATION
// ============================================

bookingSchema.pre("validate", function () {
  // A booking must contain at least one service.
  if (
    !this.services ||
    this.services.length === 0
  ) {
    throw new Error(
      "A booking must contain at least one service"
    );
  }

  // Start time must be earlier than end time.
  if (this.startTime && this.endTime) {
    if (this.startTime >= this.endTime) {
      throw new Error(
        "Appointment start time must be earlier than end time"
      );
    }
  }

  // Home Service requires location.
  if (
    this.serviceType === "Home" &&
    !this.serviceLocation
  ) {
    throw new Error(
      "Service location is required for Home Service"
    );
  }

  // Shop Service also requires a location snapshot.
  if (
    this.serviceType === "Shop" &&
    !this.serviceLocation
  ) {
    throw new Error(
      "Service location is required for Shop Service"
    );
  }

  // Make sure price snapshots exist for the
  // selected services on newly created bookings.
  if (
    this.isNew &&
    (!this.servicePriceBreakdown ||
      this.servicePriceBreakdown.length === 0)
  ) {
    throw new Error(
      "Service price breakdown is required for a new booking"
    );
  }
});

// ============================================
// MODEL EXPORT
// ============================================

module.exports =
  mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);
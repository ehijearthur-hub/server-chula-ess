const mongoose = require("mongoose");

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// LOCATION SNAPSHOT SCHEMA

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

// BOOKING SCHEMA

const bookingSchema = new mongoose.Schema(
  {
    // CUSTOMER

    // The authenticated customer who created
    // this booking.
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // SERVICES

    // A customer can select ANY number of services.
    //
    // Example:
    // [Nails, Pedicure, Cluster Lashes]
    //
    // The actual service information comes from
    // the Service collection.
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
      },
    ],

    // Total duration of all selected services.
    //
    // Example:
    // Nails = 60 minutes
    // Pedicure = 45 minutes
    //
    // totalDuration = 105 minutes
    //
    // This is used by the availability system.
    totalDuration: {
      type: Number,
      required: true,
      min: 1,
    },

    
    // APPOINTMENT

    appointmentDate: {
      type: Date,
      required: true,
      index: true,
    },

    // Appointment start time.
    // Example: "10:00"
    startTime: {
      type: String,
      required: true,
      trim: true,
      match: [
        TIME_REGEX,
        "Start time must be in HH:mm format",
      ],
    },

    // Appointment end time.
    // Example: "11:45"
    //
    // This is calculated from the start time and
    // combined service duration.
    endTime: {
      type: String,
      required: true,
      trim: true,
      match: [
        TIME_REGEX,
        "End time must be in HH:mm format",
      ],
    },


    // SERVICE TYPE

    serviceType: {
      type: String,
      enum: ["Home", "Shop"],
      required: true,
    },

    // SERVICE LOCATION

    // Stores the location where the appointment
    // will actually take place.
    //
    // For Home Service:
    // customer's supplied location.
    //
    // For Shop Service:
    // snapshot of the Admin's current business
    // location at the time of booking.
    serviceLocation: {
      type: locationSchema,
      required: true,
    },

    // CUSTOMER REQUIREMENTS

    // Additional information supplied by the
    // customer.
    //
    // Examples:
    // "Simple nude nail design"
    // "Medium almond nails"
    // "Bring my own wig"
    additionalDetails: {
      type: String,
      trim: true,
      default: null,
    },

    // BOOKING PRICE

    // The applicable price for the booking.
    //
    // This can be determined/reviewed by the
    // Admin because some services have flexible
    // or starting prices.
    totalPrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    // BOOKING STATUS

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

    
    // RESCHEDULING

    // Stores the previous appointment information
    // when an Admin reschedules a booking.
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

    
    // CANCELLATION

    cancellationReason: {
      type: String,
      trim: true,
      default: null,
    },

    
    // ADMIN NOTES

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


// INDEXES

// Useful for finding bookings for a particular
// customer on a particular date.
bookingSchema.index({
  customer: 1,
  appointmentDate: 1,
});

// Useful when checking appointment conflicts.
bookingSchema.index({
  appointmentDate: 1,
  startTime: 1,
  endTime: 1,
  status: 1,
});


// VALIDATION

bookingSchema.pre("validate", function () {
  // A booking must contain at least one service.
  if (!this.services || this.services.length === 0) {
    throw new Error(
      "A booking must contain at least one service"
    );
  }

  // Make sure appointment time is valid.
  if (this.startTime && this.endTime) {
    if (this.startTime >= this.endTime) {
      throw new Error(
        "Appointment start time must be earlier than end time"
      );
    }
  }

  // Home Service requires a customer-provided location.
  if (
    this.serviceType === "Home" &&
    !this.serviceLocation
  ) {
    throw new Error(
      "Service location is required for Home Service"
    );
  }

  // Shop Service also needs a location because
  // the current business location is stored
  // as a snapshot on the booking.
  if (
    this.serviceType === "Shop" &&
    !this.serviceLocation
  ) {
    throw new Error(
      "Service location is required for Shop Service"
    );
  }
});

module.exports = mongoose.model(
  "Booking",
  bookingSchema
);
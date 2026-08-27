const Service = require("../models/Service");

// Create a new service
const createService = async (serviceData) => {
  const service = await Service.create(serviceData);

  return service;
};

// Get all services
// Primarily used by Admin to manage the service catalogue.
const getAllServices = async () => {
  const services = await Service.find().sort({ createdAt: -1 });

  return services;
};

// Get only active services
// Used by customers when selecting services for a booking.
const getActiveServices = async () => {
  const services = await Service.find({ isActive: true }).sort({
    createdAt: -1,
  });

  return services;
};

// Get a single service by ID
const getServiceById = async (serviceId) => {
  const service = await Service.findById(serviceId);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  return service;
};

// Update a service
// Can be used by Admin to update name, description,
// price, duration, category, or active status.
const updateService = async (serviceId, updateData) => {
  const service = await Service.findByIdAndUpdate(
    serviceId,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  return service;
};

// Deactivate a service
// We deactivate instead of deleting so existing bookings
// can continue to reference the historical service.
const deactivateService = async (serviceId) => {
  const service = await Service.findByIdAndUpdate(
    serviceId,
    { isActive: false },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  return service;
};

module.exports = {
  createService,
  getAllServices,
  getActiveServices,
  getServiceById,
  updateService,
  deactivateService,
};
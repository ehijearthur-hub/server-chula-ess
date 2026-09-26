const Service = require("../models/Service");

// ============================================
// PRICE NORMALIZATION
// ============================================

const normalizePrice = (value, fieldName) => {
  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    const error = new Error(
      `${fieldName} must be a valid non-negative number`
    );

    error.statusCode = 400;

    throw error;
  }

  return price;
};

// ============================================
// PREPARE SERVICE DATA
// ============================================

const prepareServiceData = (serviceData) => {
  const data = {
    ...serviceData,
  };

  // --------------------------------------------
  // SHOP PRICE
  // --------------------------------------------

  let shopPrice;

  if (data.shopPrice !== undefined) {
    shopPrice = normalizePrice(
      data.shopPrice,
      "Shop price"
    );
  } else if (data.price !== undefined) {
    // Backward compatibility:
    // old "price" becomes Shop price.
    shopPrice = normalizePrice(
      data.price,
      "Price"
    );
  }

  if (shopPrice === undefined) {
    const error = new Error(
      "Shop price is required"
    );

    error.statusCode = 400;

    throw error;
  }

  // --------------------------------------------
  // HOME PRICE
  // --------------------------------------------

  let homePrice;

  if (data.homePrice !== undefined) {
    homePrice = normalizePrice(
      data.homePrice,
      "Home price"
    );
  } else {
    // For existing/legacy services,
    // default Home price to Shop price
    // until Admin sets a separate Home price.
    homePrice = shopPrice;
  }

  // Keep legacy price field equal to Shop price.
  data.price = shopPrice;
  data.shopPrice = shopPrice;
  data.homePrice = homePrice;

  return data;
};

// ============================================
// CREATE SERVICE
// ============================================

const createService = async (serviceData) => {
  const preparedData =
    prepareServiceData(serviceData);

  const service = await Service.create(
    preparedData
  );

  return service;
};

// ============================================
// GET ALL SERVICES
// ADMIN
// ============================================

const getAllServices = async () => {
  const services = await Service.find().sort({
    createdAt: -1,
  });

  return services;
};

// ============================================
// GET ACTIVE SERVICES
// CUSTOMER
// ============================================

const getActiveServices = async () => {
  const services = await Service.find({
    isActive: true,
  }).sort({
    createdAt: -1,
  });

  return services;
};

// ============================================
// GET SINGLE SERVICE
// ============================================

const getServiceById = async (serviceId) => {
  const service = await Service.findById(
    serviceId
  );

  if (!service) {
    const error = new Error(
      "Service not found"
    );

    error.statusCode = 404;

    throw error;
  }

  return service;
};

// ============================================
// UPDATE SERVICE
// ============================================

const updateService = async (
  serviceId,
  updateData
) => {
  const existingService =
    await Service.findById(serviceId);

  if (!existingService) {
    const error = new Error(
      "Service not found"
    );

    error.statusCode = 404;

    throw error;
  }

  const updates = {
    ...updateData,
  };

  // --------------------------------------------
  // PRICE UPDATES
  // --------------------------------------------

  let shopPrice =
    existingService.shopPrice ??
    existingService.price;

  let homePrice =
    existingService.homePrice ??
    existingService.price;

  // If Admin sends shopPrice
  if (updates.shopPrice !== undefined) {
    shopPrice = normalizePrice(
      updates.shopPrice,
      "Shop price"
    );
  }

  // If Admin sends old "price"
  // treat it as Shop price.
  if (
    updates.price !== undefined &&
    updates.shopPrice === undefined
  ) {
    shopPrice = normalizePrice(
      updates.price,
      "Price"
    );
  }

  // If Admin sends homePrice
  if (updates.homePrice !== undefined) {
    homePrice = normalizePrice(
      updates.homePrice,
      "Home price"
    );
  }

  // Keep all price fields synchronized
  updates.price = shopPrice;
  updates.shopPrice = shopPrice;
  updates.homePrice = homePrice;

  const service =
    await Service.findByIdAndUpdate(
      serviceId,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

  return service;
};

// ============================================
// DEACTIVATE SERVICE
// ============================================

const deactivateService = async (
  serviceId
) => {
  const service =
    await Service.findByIdAndUpdate(
      serviceId,
      {
        isActive: false,
      },
      {
        new: true,
        runValidators: true,
      }
    );

  if (!service) {
    const error = new Error(
      "Service not found"
    );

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
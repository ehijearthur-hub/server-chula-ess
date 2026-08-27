const {
  createService,
  getAllServices,
  getActiveServices,
  getServiceById,
  updateService,
  deactivateService,
} = require("../services/service.service");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// Create a new service
const create = asyncHandler(async (req, res) => {
  const service = await createService(req.body);

  return success(res, 201, "Service created successfully", service);
});

// Get all services
const getAll = asyncHandler(async (req, res) => {
  const services = await getAllServices();

  return success(res, 200, "Services retrieved successfully", services);
});

// Get active services for customers
const getActive = asyncHandler(async (req, res) => {
  const services = await getActiveServices();

  return success(
    res,
    200,
    "Active services retrieved successfully",
    services
  );
});

// Get a single service
const getOne = asyncHandler(async (req, res) => {
  const service = await getServiceById(req.params.id);

  return success(res, 200, "Service retrieved successfully", service);
});

// Update a service
const update = asyncHandler(async (req, res) => {
  const service = await updateService(req.params.id, req.body);

  return success(res, 200, "Service updated successfully", service);
});

// Deactivate a service
const deactivate = asyncHandler(async (req, res) => {
  const service = await deactivateService(req.params.id);

  return success(res, 200, "Service deactivated successfully", service);
});

module.exports = {
  create,
  getAll,
  getActive,
  getOne,
  update,
  deactivate,
};
const {
  createService,
  getAllServices,
  getActiveServices,
  getServiceById,
  updateService,
  deactivateService,
} = require("../services/serviceService");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// CREATE SERVICE
// ADMIN
// ============================================

const create = asyncHandler(async (req, res) => {
  const service = await createService(
    req.body
  );

  return success(
    res,
    201,
    "Service created successfully",
    service
  );
});

// ============================================
// GET ALL SERVICES
// ADMIN
// ============================================

const getAll = asyncHandler(async (req, res) => {
  const services =
    await getAllServices();

  return success(
    res,
    200,
    "Services retrieved successfully",
    services
  );
});

// ============================================
// GET ACTIVE SERVICES
// CUSTOMER
// ============================================

const getActive = asyncHandler(
  async (req, res) => {
    const services =
      await getActiveServices();

    return success(
      res,
      200,
      "Active services retrieved successfully",
      services
    );
  }
);

// ============================================
// GET SINGLE SERVICE
// ============================================

const getOne = asyncHandler(
  async (req, res) => {
    const service =
      await getServiceById(
        req.params.id
      );

    return success(
      res,
      200,
      "Service retrieved successfully",
      service
    );
  }
);

// ============================================
// UPDATE SERVICE
// ADMIN
// ============================================

const update = asyncHandler(
  async (req, res) => {
    const service =
      await updateService(
        req.params.id,
        req.body
      );

    return success(
      res,
      200,
      "Service updated successfully",
      service
    );
  }
);

// ============================================
// DEACTIVATE SERVICE
// ADMIN
// ============================================

const deactivate = asyncHandler(
  async (req, res) => {
    const service =
      await deactivateService(
        req.params.id
      );

    return success(
      res,
      200,
      "Service deactivated successfully",
      service
    );
  }
);

module.exports = {
  create,
  getAll,
  getActive,
  getOne,
  update,
  deactivate,
};
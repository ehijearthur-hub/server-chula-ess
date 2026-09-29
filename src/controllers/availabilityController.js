const {
  createAvailability,
  getAvailabilityByDate,
  getPublicAvailability,
  getAllAvailability,
  updateAvailability,
  deleteAvailability,
  checkSlotAvailability,
} = require("../services/availabilityService");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// CREATE AVAILABILITY
// ADMIN
// ============================================

const create = asyncHandler(async (req, res) => {
  const availability = await createAvailability(req.body);

  return success(res, 201, "Availability created successfully", availability);
});

// ============================================
// GET AVAILABILITY BY DATE
// PUBLIC
// ============================================

const getByDate = asyncHandler(async (req, res) => {
  const availability = await getAvailabilityByDate(req.params.date);

  return success(res, 200, "Availability retrieved successfully", availability);
});

// ============================================
// GET PUBLIC AVAILABILITY
// CUSTOMER BOOKING
// ============================================

const getPublic = asyncHandler(async (req, res) => {
  const availability = await getPublicAvailability();

  return success(
    res,
    200,
    "Public availability retrieved successfully",
    availability,
  );
});

// ============================================
// GET ALL AVAILABILITY
// ADMIN
// ============================================

const getAll = asyncHandler(async (req, res) => {
  const availability = await getAllAvailability();

  return success(
    res,
    200,
    "Availability records retrieved successfully",
    availability,
  );
});

// ============================================
// CHECK SLOT AVAILABILITY
// PUBLIC
// ============================================

const checkSlot = asyncHandler(async (req, res) => {
  const { date, startTime, endTime } = req.query;

  const result = await checkSlotAvailability({
    date,
    startTime,
    endTime,
  });

  return success(
    res,
    200,
    result.available ? "Time slot is available" : "Time slot is not available",
    result,
  );
});

// ============================================
// UPDATE AVAILABILITY
// ADMIN
// ============================================

const update = asyncHandler(async (req, res) => {
  const availability = await updateAvailability(req.params.id, req.body);

  return success(res, 200, "Availability updated successfully", availability);
});

// ============================================
// DELETE AVAILABILITY
// ADMIN
// ============================================

const remove = asyncHandler(async (req, res) => {
  await deleteAvailability(req.params.id);

  return success(res, 200, "Availability deleted successfully");
});

module.exports = {
  create,
  getByDate,
  getPublic,
  getAll,
  checkSlot,
  update,
  remove,
};

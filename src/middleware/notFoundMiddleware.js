const { error } = require("../utils/response");

const notFound = (req, res) => {
  return error(
    res,
    404,
    `Route not found: ${req.originalUrl}`
  );
};

module.exports = notFound;
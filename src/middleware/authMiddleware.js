const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { error } = require('../utils/response');
const { asyncHandler } = require('../utils/helpers');

const protect = asyncHandler(async (req, res, next) => {
    let token;
    if ( req.headers.authorization?.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
        return error(res, 401, 'Not authorized, no token provided');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
        return error(res, 401, 'Not authorized, user not found or inactive');
    }

    req.user = user;
    next();
});

module.exports = { protect };

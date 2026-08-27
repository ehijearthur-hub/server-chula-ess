const { error } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Server error';

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Resource not found';
    }

    if (err.name === 'ValidationError') {
        statusCode = 422;
        message = Object.values(err.errors).map((val) => val.message).join(', ');
    }

    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {}) [0];
        message = field ? `${field} already in use` : 'Duplicate value';
    }

    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message ='Not authorized, invalid token';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Not authorized, token expired';
    }

    if (process.env.NODE_ENV !== 'production') {
        console.error(err);
    }

    return error(res, statusCode, message);
};

module.exports = errorHandler;
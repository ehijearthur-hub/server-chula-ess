const { body, validationResult } = require('express-validator');
const { error } = require('../utils/response');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return error(res, 422, 'Validation failed', errors.array());
    }
    next();
};

const registerRules = [
    body('fullname').trim().notEmpty().withMessage('Fullname is required'),
    body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('phoneNumber').trim().notEmpty().withMessage('Phone number is required').isMobilePhone('any').withMessage('A valid phone number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
    body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { validate, loginRules, registerRules };
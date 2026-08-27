const authService = require('../services/authService');
const User = require('../models/User')
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/helpers');

const toSafeUser = (user) => ({
    id: user._id,
    fullname: user.fullname,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
});


const register = asyncHandler(async (req, res) => {
    const { fullname, email, phoneNumber, password } = req.body;
    const { user, token } = await authService.registerUser({ fullname, email, phoneNumber, password });

    return success(res, 201, 'Account created successfully', {
        token,
        user: toSafeUser(user),
    });
});


const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, token } = await authService.loginUser({ email, password });

    return success(res, 200, 'Login successful', {
        token,
        user: toSafeUser(user),
    });
});


const getMe = asyncHandler(async ( req, res) => {
    return success( res, 200, 'User profile retrieved', toSafeUser(req.user));
});



module.exports = { register, login, getMe };
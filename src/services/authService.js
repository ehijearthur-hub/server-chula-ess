const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');


const hashPassword = async (plainPassword) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(plainPassword, salt);
};



const comparePassword = async (plainPassword, passwordHash) => {
    return bcrypt.compare(plainPassword, passwordHash);
};



const registerUser = async ({ fullname, email, phoneNumber, password }) => {
    const existing = await User.findOne({ email });
    if (existing) {
        const err = new Error('Email already in use');
        err.statusCode = 409;
        throw err;
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
        fullname,
        email,
        phoneNumber,
        passwordHash,
        role: 'Customer',
    });

    const token = generateToken(user._id);
    return { user, token };
};



const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !user.isActive) {
        const err = new Error('Invalid email or password');
        err.statusCode = 401;
        throw err;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
        const err = new Error('Invald email or password');
        err.statusCode = 401;
        throw err;
    }

    const token = generateToken(user._id);
    return { user, token };
};



module.exports = { hashPassword, comparePassword, registerUser, loginUser };
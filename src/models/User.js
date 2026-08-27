const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({

    fullname:{
        type: String,
        required: [true, 'Your fullname is required'],
        trim: true,
    },

    email:{
        type: String,
        required: [true, 'Your email is required'],
        unique: true,
        trim: true,
        lowercase: true,
    },

    passwordHash:{
        type: String,
        required: [true, 'A password is required'],
        select: false,
    },

    role:{
        type: String,
        enum: ['Customer', 'Admin'],
        default: 'Customer'
    },

    phoneNumber:{
        type: String,
        required: [true, 'Your phone number is required'],
        trim: true,
    },
    
    isActive: { 
        type: Boolean, 
        default: true 
    },

}, { timestamps: true });


module.exports = mongoose.model('User', userSchema);
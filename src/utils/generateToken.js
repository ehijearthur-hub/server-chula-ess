// const jwt = require('jsonwebtoken');

// const generateToken = (adminId) => {

//     return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
//         expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        
//     });
// };


// module.exports = generateToken;

const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};

module.exports = generateToken;
const { error } = require('../utils/response');

const requireAdmin = (req, res, next) => {

    if (!req.user || req.user.role !== 'Admin') {

        return error( res, 403, 'Admin access required');
        
    }

    next();

}

module.exports = { requireAdmin };
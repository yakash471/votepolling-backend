const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config    
const jwtSecret = process.env.jwtSecret;
module.exports = {
    authenticateToken: (req, res, next) => {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) return res.sendStatus(401);
        jwt.verify(token, jwtSecret, (err, user) => {
            if (err) return res.sendStatus(403);
            req.user = user;
            next();
        }
        );
    },
    authorizeRoles: (...roles) => {
        return (req, res, next) => {
            if (!roles.includes(req.user.userType)) {
                return res.status(403).json({ message: 'Access denied' });
            }
            next();
        };
    }   
};
    
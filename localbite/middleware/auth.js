const jwt = require('jsonwebtoken');

// Middleware to verify if the user has a valid JWT token
const verifyToken = (req, res, next) => {
    // Look for the Authorization header
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(403).json({ success: false, message: 'No token provided. Access denied!' });
    }

    // Token format is usually "Bearer <token>"
    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(403).json({ success: false, message: 'Invalid token format.' });
    }

    try {
        // Verify the token using the secret from .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_here');
        // Attach the decoded user info to the request object so routes can use it
        req.user = decoded;
        next(); // Move to the next middleware or route handler
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Token is invalid or expired.' });
    }
};

// Middleware to check if the logged-in user is an admin
const verifyAdmin = (req, res, next) => {
    // We assume verifyToken has already been called and req.user is set
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ success: false, message: 'Admin access required.' });
    }
};

module.exports = {
    verifyToken,
    verifyAdmin
};

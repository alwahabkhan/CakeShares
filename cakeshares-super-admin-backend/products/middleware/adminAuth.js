// Import required modules
const jwt = require('jsonwebtoken');
const { secret } = require('../config'); // Import secret key from config
const { ADMIN, ADMIN_JWT } = global; // Get ADMIN and ADMIN_JWT models from global scope

// Middleware to authenticate admin using JWT
module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization; // Get the Authorization header from request

  // If no Authorization header is found, return error
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  const token = authHeader.split(' ')[1]; // Extract token from header (after 'Bearer')

  // If token is null or undefined, return error
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If token is invalid or expired, return error
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`, // Send error details
      });
    }

    // Find admin by ID decoded from token
    const admin = await ADMIN.findById(decodedToken.id);
    if (!admin) {
      return res.status(401).send({
        error: true,
        message: 'Unauthorized!', // If admin not found, return unauthorized
      });
    }

    // Check if the token exists in the database (active session)
    const isValid = await ADMIN_JWT.findOne({ token });
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!', // Token is not valid anymore
      });
    }

    // Attach admin info to request object and continue to next middleware
    req.admin = admin;
    next();
  });
};

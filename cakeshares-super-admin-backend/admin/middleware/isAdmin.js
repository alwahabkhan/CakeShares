// Import JWT for token verification
const jwt = require('jsonwebtoken');

// Import secret key from config
const { secret } = require('../config/index');

// Access ADMIN and ADMIN_JWT models from global
const { ADMIN, ADMIN_JWT } = global;

// Middleware to authenticate admin requests
module.exports = (req, res, next) => {
  // Get the Authorization header from the request
  const authHeader = req.headers.authorization;

  // If header is missing, return 401 Unauthorized
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  // Extract the token part from the header
  const token = authHeader.split(' ')[1];

  // If token is not present, return 401
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If verification fails, return error message
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`,
      });
    }

    // Find the admin by ID from the decoded token
    const admin = await ADMIN.findById(decodedToken.id);

    // If no admin is found, return Unauthorized
    if (!admin) {
      return res.status(401).send({
        error: true,
        message: 'Unauthorized!',
      });
    }

    // Check if the token exists in the ADMIN_JWT collection
    const isValid = await ADMIN_JWT.findOne({ token });

    // If token is not valid (not in DB), ask to login again
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!',
      });
    }

    // Attach the admin to the request for use in next middleware or route
    req.admin = admin;

    // Proceed to next middleware or route handler
    next();
  });
};

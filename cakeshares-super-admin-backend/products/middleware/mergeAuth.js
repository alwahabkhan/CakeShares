// Import required modules
const jwt = require('jsonwebtoken'); // For verifying JWT tokens
const { secret } = require('../config'); // Secret key for JWT from config
const { ADMIN, ADMIN_JWT, USER, USER_JWT } = global; // Access global models

// Middleware function to authenticate either admin or user
module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization; // Get Authorization header

  // If Authorization header is missing
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  const token = authHeader.split(' ')[1]; // Extract token from header (after "Bearer")

  // If token is null or undefined
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using jwt and secret
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If token verification fails
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${err.name}: ${err.message}`, // Send specific error name and message
      });
    }

    // Try finding the admin using decoded ID
    const admin = await ADMIN.findById(decodedToken.id);

    // If not admin, try finding the user
    const user = !admin ? await USER.findById(decodedToken.id) : null;

    // If neither admin nor user is found
    if (!admin && !user) {
      return res.status(401).send({
        error: true,
        message: 'Unauthorized!',
      });
    }

    // If admin is found
    if (admin) {
      const isValidAdminToken = await ADMIN_JWT.findOne({ token }); // Check if token exists in admin JWT store
      if (!isValidAdminToken) {
        return res.status(401).send({
          error: true,
          message: 'Kindly Login Again!', // Token is invalid or expired
        });
      }
      req.owner = admin; // Set the authenticated admin on the request
      req.isAdmin = true; // Flag to indicate it's an admin
    } else {
      // If user is found
      const isValidUserToken = await USER_JWT.findOne({ token }); // Check if token exists in user JWT store
      if (!isValidUserToken) {
        return res.status(401).send({
          error: true,
          message: 'Kindly Login Again!', // Token is invalid or expired
        });
      }

      req.isUser = true; // Flag to indicate it's a user
      req.owner = user; // Set the authenticated user on the request
    }

    next(); // Proceed to the next middleware or route handler
  });
};

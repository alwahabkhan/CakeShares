// Import JWT module to verify tokens
const jwt = require('jsonwebtoken');
// Import secret key used for signing/verifying tokens
const { secret } = require('../config');
// Access global models for Admins and Users and their token collections
const { ADMIN, ADMIN_JWT, USER, USER_JWT } = global;

module.exports = async (req, res, next) => {
  // Get Authorization header from the request
  const authHeader = req.headers.authorization;

  // If the header is missing, return unauthorized error
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  // Extract the token from "Bearer <token>" format
  const token = authHeader.split(' ')[1];

  // If token is missing, return unauthorized error
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using JWT and the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If token is invalid or expired, return error
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${err.name}: ${err.message}`,
      });
    }

    // Try to find the user in the admin collection first
    const admin = await ADMIN.findById(decodedToken.id);
    // If not an admin, try to find in the user collection
    const user = !admin ? await USER.findById(decodedToken.id) : null;

    // If neither admin nor user is found, return unauthorized
    if (!admin && !user) {
      return res.status(401).send({
        error: true,
        message: 'Unauthorized!',
      });
    }

    // If admin is authenticated
    if (admin) {
      // Check if the admin token is valid (still exists in DB)
      const isValidAdminToken = await ADMIN_JWT.findOne({ token });
      if (!isValidAdminToken) {
        return res.status(401).send({
          error: true,
          message: 'Kindly Login Again!',
        });
      }
      // Set request properties for later use
      req.owner = admin;
      req.isAdmin = true;
    } else {
      // If user is authenticated
      // Check if the user token is valid (still exists in DB)
      const isValidUserToken = await USER_JWT.findOne({ token });
      if (!isValidUserToken) {
        return res.status(401).send({
          error: true,
          message: 'Kindly Login Again!',
        });
      }

      // Set request properties for later use
      req.isUser = true;
      req.owner = user;
    }

    // Continue to next middleware or route handler
    next();
  });
};

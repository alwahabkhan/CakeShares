const jwt = require('jsonwebtoken'); // Import JSON Web Token package
const { secret } = require('../config'); // Import secret key from config
const { USER, USER_JWT } = global; // Get USER and USER_JWT models from global object

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization; // Get Authorization header from request

  // If Authorization header is missing, respond with 401 error
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  const token = authHeader.split(' ')[1]; // Extract token from "Bearer <token>"

  // If token is missing after splitting, respond with 401 error
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If token is invalid or expired, respond with 401 error
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`,
      });
    }

    // Find the user by decoded token ID
    const user = await USER.findById(decodedToken.id);

    // If user is not found in database, respond with 401 error
    if (!user) {
      return res.status(401).send({
        error: true,
        message: 'User Not Found!',
      });
    }

    // Check if the token exists in USER_JWT collection (for token invalidation support)
    const isValid = await USER_JWT.findOne({ token });

    // If token is not found in USER_JWT, consider it invalid and respond with 401
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!',
      });
    }

    // Attach user to request object for later use in controllers
    req.user = user;
    next(); // Proceed to next middleware or route handler
  });
};

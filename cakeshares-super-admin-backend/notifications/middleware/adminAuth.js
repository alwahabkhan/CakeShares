// Import JWT package for verifying tokens
const jwt = require('jsonwebtoken');
// Import secret key from config
const { secret } = require('../config');
// Access global ADMIN model and ADMIN_JWT model
const { ADMIN, ADMIN_JWT } = global;

module.exports = (req, res, next) => {
  // Get the authorization header from the request
  const authHeader = req.headers.authorization;

  // If no authorization header is present, respond with an error
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  // Extract the token from the authorization header (Bearer <token>)
  const token = authHeader.split(' ')[1];

  // If token is not present, respond with an error
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If token verification fails, respond with error
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`,
      });
    }

    // Find the admin in the database using the decoded token ID
    const admin = await ADMIN.findById(decodedToken.id);
    // If no admin is found, respond with unauthorized error
    if (!admin) {
      return res.status(401).send({
        error: true,
        message: 'Unauthorized!',
      });
    }

    // Check if the token exists in the ADMIN_JWT collection
    const isValid = await ADMIN_JWT.findOne({ token });
    // If token is not valid (possibly expired or logged out), respond with error
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!',
      });
    }

    // Attach the admin object to the request for future middleware/controllers
    req.admin = admin;
    // Proceed to the next middleware
    next();
  });
};

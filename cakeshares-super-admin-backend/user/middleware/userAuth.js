// userAuth.js

// Importing required modules
const jwt = require('jsonwebtoken');
const { secret } = require('../config'); // Secret key used to verify JWT
const { USER, USER_JWT } = global; // Accessing global models

// Exporting middleware function for user authentication
module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization; // Getting the Authorization header from the request

  // If Authorization header is missing
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  // Extracting token from header (format: Bearer <token>)
  const token = authHeader.split(' ')[1];

  // If token is not present
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verifying token using secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    if (err) {
      // If verification fails (invalid or expired token)
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`,
      });
    }

    // If token is valid, find the user from database using decodedToken.id
    const user = await USER.findById(decodedToken.id);

    // If user is not found
    if (!user) {
      return res.status(401).send({
        error: true,
        message: 'User Not Found!',
      });
    }

    // Check if the token exists in USER_JWT collection (token must be active)
    const isValid = await USER_JWT.findOne({ token });

    // If token is not found in the database (maybe user logged out)
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!',
      });
    }

    // Attach the user to the request object so it can be accessed in the next middleware or route
    req.user = user;
    next(); // Proceed to next middleware or route handler
  });
};

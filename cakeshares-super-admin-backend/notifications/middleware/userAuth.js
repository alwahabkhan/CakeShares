// Importing jsonwebtoken library for verifying JWT tokens
const jwt = require('jsonwebtoken');

// Importing the secret key used for JWT verification from config file
const { secret } = require('../config');

// Destructuring USER and USER_JWT models from global object
const { USER, USER_JWT } = global;

// Exporting a middleware function to authenticate users using JWT
module.exports = (req, res, next) => {
  // Extracting the Authorization header from the request
  const authHeader = req.headers.authorization;

  // If no Authorization header is present, respond with 401 Unauthorized
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  // Extract the token from the Authorization header (format: "Bearer <token>")
  const token = authHeader.split(' ')[1];

  // If token is not present, respond with 401 Unauthorized
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the JWT token using the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If verification fails, respond with 401 Unauthorized and the error details
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`,
      });
    }

    // Find the user in the database using the decoded token's ID
    const user = await USER.findById(decodedToken.id);

    // If no user is found, respond with 401 Unauthorized
    if (!user) {
      return res.status(401).send({
        error: true,
        message: 'User Not Found!',
      });
    }

    // Check if the token exists in the USER_JWT collection (valid login session)
    const isValid = await USER_JWT.findOne({ token });

    // If token is not found in USER_JWT, respond with 401 Unauthorized
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!',
      });
    }

    // Attach the authenticated user to the request object
    req.user = user;

    // Proceed to the next middleware or route handler
    next();
  });
};

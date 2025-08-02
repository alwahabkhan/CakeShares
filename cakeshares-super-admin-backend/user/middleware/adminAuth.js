// Import required modules
const jwt = require('jsonwebtoken');
const { secret } = require('../config');
const { ADMIN, ADMIN_JWT } = global;

// Exporting middleware function to authorize admin users
module.exports = (req, res, next) => {
  // Extract the Authorization header from the request
  const authHeader = req.headers.authorization;

  // If no authorization header is provided, respond with 401
  if (!authHeader) {
    return res.status(401).send({
      error: true,
      message: 'Authorization Header Missing!',
    });
  }

  // Extract the token from the Bearer string
  const token = authHeader.split(' ')[1];

  // If token is missing or null, respond with 401
  if (!token) {
    return res.status(401).send({
      error: true,
      message: 'Token must be non-null!',
    });
  }

  // Verify the token using the secret key
  jwt.verify(token, secret, async (err, decodedToken) => {
    // If verification fails, respond with 401 and error message
    if (err) {
      return res.status(401).send({
        error: true,
        message: `${`${err.name}:${err.message}`}`,
      });
    }

    // Find admin in the database using decoded token ID
    const admin = await ADMIN.findById(decodedToken.id);
    if (!admin) {
      return res.status(401).send({
        error: true,
        message: 'Unauthorized!',
      });
    }

    // Check if the token exists in the ADMIN_JWT collection (active session)
    const isValid = await ADMIN_JWT.findOne({ token });
    if (!isValid) {
      return res.status(401).send({
        isUnAuthorized: true,
        message: 'Kindly Login Again!',
      });
    }

    // Set admin info to the request object for further access in route
    req.admin = admin;
    
    // Proceed to the next middleware or route handler
    next();
  });
};

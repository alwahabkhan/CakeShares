const { verifyToken } = require('../../middleware');  // Import the verifyToken middleware to verify the socket's authentication token

// Socket authentication function that checks the validity of the socket's authentication
const socketAuth = async (socket, next) => {
  try {
    const token = socket?.handshake?.auth?.token;  // Extract the token from the socket's handshake authentication data
    const type = socket?.handshake?.auth?.type;    // Extract the type (e.g., user type like 'Buyer', 'Seller', etc.)

    // If no token is provided, return an error indicating that the token is missing
    if (!token) {
      const socketError = new Error('NOT_AUTHORIZED: Token is missing');
      return next(socketError);  // Call the next middleware with the error
    }

    // Verify the token by calling the verifyToken function, which returns user data if valid
    const userData = await verifyToken(token);
    
    // If the token is invalid (i.e., no user data returned), return an error
    if (!userData) {
      const socketError = new Error('NOT_AUTHORIZED: Invalid token');
      return next(socketError);  // Call the next middleware with the error
    }

    // If the token is valid, assign the type (e.g., user type) to the userData
    userData.type = type;

    // Attach the user data to the socket object so that it can be accessed later
    socket.user = userData;
  } catch (error) {
    // If an error occurs during token verification or user data assignment, return a general authentication failure error
    const socketError = new Error('NOT_AUTHORIZED: Authentication failed');
    return next(socketError);  // Call the next middleware with the error
  }
  
  next();  // Proceed to the next middleware after successful authentication
};

module.exports = { socketAuth };  // Export the socketAuth function for use in other parts of the application

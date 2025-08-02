/**
 *
 * @param {Function} fn  // Takes an async route handler function as a parameter
 * @returns              // Returns a new function that wraps the async function in a try-catch block
 */
module.exports = fn => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next); // Attempt to run the passed async function
    } catch (error) {
      let message = null;
      let code = null;

      // Handle different types of common errors with custom messages and status codes
      if (error instanceof TypeError) {
        message = `Invalid request${error.message && ': ' + error.message}`; // Type-related error
        code = 400;
      } else if (error instanceof SyntaxError) {
        message = `Syntax error${error.message && ': ' + error.message}`; // Syntax error in input
        code = 400;
      } else if (error instanceof RangeError) {
        message = `Invalid range${error.message && ': ' + error.message}`; // Out-of-range value error
        code = 400;
      } else {
        // Generic error handler - attempts to extract message and error code from error.message
        let [msg, errorCode] = error.message.split(':');
        if (typeof errorCode === 'string') {
          errorCode = Number(errorCode.trim()); // Convert string error code to number if present
        }
        if (errorCode) {
          message = msg;
          code = errorCode; // Use custom error code if found
        } else {
          message = error.message;
          code = 500; // Default to internal server error
        }
      }

      // Send formatted error response
      return res.status(code).json({
        message: message,
        success: false,
      });
    }
  };
};

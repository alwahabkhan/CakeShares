/**
 * Middleware wrapper to handle async errors gracefully in Express routes
 *
 * @param {Function} fn - The async route handler function
 * @returns {Function} - A new function that handles errors using try-catch
 */
module.exports = fn => {
  return async (req, res, next) => {
    try {
      // Try to execute the original async function
      await fn(req, res, next);
    } catch (error) {
      // Initialize error response variables
      let message = null;
      let code = null;

      // Handle different types of known errors with specific messages and status codes
      if (error instanceof TypeError) {
        message = `Invalid request${error.message && ': ' + error.message}`;
        code = 400;
      } else if (error instanceof SyntaxError) {
        message = `Syntax error${error.message && ': ' + error.message}`;
        code = 400;
      } else if (error instanceof RangeError) {
        message = `Invalid range${error.message && ': ' + error.message}`;
        code = 400;
      } else {
        // Handle custom errors with the format: "message:code"
        let [msg, errorCode] = error.message.split(':');

        // If errorCode is a valid string, convert it to a number
        if (typeof errorCode === 'string') {
          errorCode = Number(errorCode.trim());
        }

        // If code exists, use it; otherwise, default to 500 (Internal Server Error)
        if (errorCode) {
          message = msg;
          code = errorCode;
        } else {
          message = error.message;
          code = 500;
        }
      }

      // Send the error response with appropriate code and message
      return res.status(code).json({
        message: message,
        success: false,
      });
    }
  };
};

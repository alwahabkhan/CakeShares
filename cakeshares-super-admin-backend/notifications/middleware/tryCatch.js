/**
 *
 * @param {Function} fn - The async function to be wrapped (usually a controller or middleware)
 * @returns {Function} - Returns a function that handles errors thrown in async functions
 */
module.exports = fn => {
  return async (req, res, next) => {
    try {
      // Executes the passed async function
      await fn(req, res, next);
    } catch (error) {
      // Initialize message and status code variables
      let message = null;
      let code = null;

      // Handle TypeError specifically (e.g. accessing properties of undefined)
      if (error instanceof TypeError) {
        message = `Invalid request${error.message && ': ' + error.message}`;
        code = 400;
      } 
      // Handle JSON Syntax errors or invalid code syntax
      else if (error instanceof SyntaxError) {
        message = `Syntax error${error.message && ': ' + error.message}`;
        code = 400;
      } 
      // Handle range errors (e.g. out of range values)
      else if (error instanceof RangeError) {
        message = `Invalid range${error.message && ': ' + error.message}`;
        code = 400;
      } 
      // Handle all other generic errors
      else {
        // Try to extract custom message and error code from the error message string
        let [msg, errorCode] = error.message.split(':');
        if (typeof errorCode === 'string') {
          errorCode = Number(errorCode.trim());
        }
        if (errorCode) {
          message = msg;
          code = errorCode;
        } else {
          // Default to 500 Internal Server Error if no custom code is found
          message = error.message;
          code = 500;
        }
      }

      // Send the error response
      return res.status(code).json({
        message: message,
        success: false,
      });
    }
  };
};

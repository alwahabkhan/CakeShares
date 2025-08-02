import { Fetch } from '../helpers/fetchWrapper';

const authService = {
  _url: `${process.env.NEXT_PUBLIC_ADMIN_URL}`, // URL for the admin service, coming from environment variables

  // Async function to handle user login
  async login({ email = '', password = '' }) {
    // Sending a POST request to the login endpoint with email and password
    let res = await Fetch.post(`${this._url}/login`, { email, password });
    
    // If the response status is between 200 and 299, the login is successful
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the JSON response
      return res; // Return the successful login response
    }
    
    // If not successful, extract the error message and throw an error
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong'); // Fallback error message
  },

  // Async function to get the current admin details
  async getCurrentAdmin() {
    // Sending a GET request to the '/perms' endpoint to get the current admin info
    let res = await Fetch.get(`${this._url}/perms`);
    
    // If the response status is between 200 and 299, the request was successful
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the JSON response
      return res; // Return the current admin details
    }
    
    // If not successful, extract the error message and throw an error
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong'); // Fallback error message
  },

  // Async function to handle user logout
  async logout() {
    // Sending a DELETE request to the '/logout' endpoint for logging out the user
    let res = await Fetch.delete(`${this._url}/logout`);
    
    // If the response status is between 200 and 299, the logout is successful
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the JSON response
      return res; // Return the successful logout response
    }
    
    // If not successful, extract the error message and throw an error
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong'); // Fallback error message
  },
};

export default authService; // Export the authService object for use in other parts of the app

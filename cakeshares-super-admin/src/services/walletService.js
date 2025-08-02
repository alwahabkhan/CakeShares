import { Fetch } from '../helpers/fetchWrapper';

// Wallet service for managing balance-related operations
const walletService = {
  // The base URL for wallet-related API calls, fetched from environment variables
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`,

  // Function to add balance to the user's wallet
  async addBalance(payload) {
    // Sending a POST request to add balance with the provided payload
    let res = await Fetch.upload(`${this._url}/add-balance`, 'POST', payload);
    
    // If the response is successful (status code 2xx)
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the response JSON
      return res; // Return the response data
    }
    // If not successful, throw an error with the message from the response
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to approve or reject a balance request
  async approveReject(payload) {
    // Sending a POST request to approve or reject the balance operation with the provided payload
    let res = await Fetch.post(`${this._url}/approve-balance`, payload);
    
    // If the response is successful (status code 2xx)
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the response JSON
      return res; // Return the response data
    }
    // If not successful, throw an error with the message from the response
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },
};

// Export the walletService object for use in other parts of the app
export default walletService;

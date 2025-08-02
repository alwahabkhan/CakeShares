import { Fetch } from '../helpers/fetchWrapper';

const kycService = {
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`, // Base URL for KYC-related API requests from environment variable

  // Async function to approve KYC for a user by ID
  async approveKyc(id) {
    let res = await Fetch.post(`${this._url}/approve-kyc/${id}`); // Send POST request to approve KYC
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if the request is successful
      return res; // Return the successful response
    }
    const { message } = await res.json(); // Extract the error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if something went wrong
  },

  // Async function to decline KYC for a user by ID with additional payload data
  async declineKyc(id, payload) {
    let res = await Fetch.post(`${this._url}/decline-kyc/${id}`, payload); // Send POST request to decline KYC with payload
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if the request is successful
      return res; // Return the successful response
    }
    const { message } = await res.json(); // Extract the error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if something went wrong
  },

  // Async function to fetch KYC information for a user by ID
  async getKycInfo(id) {
    let res = await Fetch.get(`${this._url}/get-kyc-info/${id}`); // Send GET request to fetch KYC information
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if the request is successful
      return res; // Return the fetched KYC information
    }
    const { message } = await res.json(); // Extract the error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if something went wrong
  },
};

export default kycService; // Export the kycService for use in other parts of the app

import { Fetch } from '../helpers/fetchWrapper'; // Fetch helper to manage API requests

const kycService = {
  // Base URL for the KYC service, fetched from environment variables
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`,

  // Function to request KYC (Know Your Customer) verification
  async requestKyc(payload) {
    // Sending a POST request to the server with the KYC payload
    let res = await Fetch.upload(`${this._url}/request-kyc`, 'POST', payload);

    // Check if the response status is successful (status code 2xx)
    if (res.status >= 200 && res.status < 300) {
      // If successful, parse and return the JSON response
      res = await res.json();
      return res;
    }

    // If the response is not successful, parse the error message from the response
    const { message } = await res.json();
    // Throw an error with the message or a default message
    throw new Error(message ?? 'Something went wrong');
  },
};

// Export the kycService for use in other parts of the application
export default kycService;

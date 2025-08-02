import { Fetch } from '../helpers/fetchWrapper';

// KYC (Know Your Customer) related service methods
const kycService = {
  // Base URL for KYC API requests, taken from environment variables
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`,

  // Method to send a KYC request with the given payload
  async requestKyc(payload) {
    // Upload the KYC request using a POST method
    let res = await Fetch.upload(`${this._url}/request-kyc`, 'POST', payload);

    // If the response is successful (status code 2xx), parse and return the JSON
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }

    // If the request failed, extract the error message and throw an error
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },
};

export default kycService;

import { Fetch } from "../helpers/fetchWrapper";

const walletService = {
  // Base URL for the wallet service API, using environment variable
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`,

  /**
   * Initiates an investment process by sending a POST request with the provided payload.
   * @param {Object} payload - The data to be sent in the request body.
   * @returns {Object} - The response data after successfully initiating the investment.
   * @throws {Error} - Throws an error if the request fails.
   */
  async initiateInvestment(payload) {
    // Send POST request to initiate investment
    let res = await Fetch.post(`${this._url}/initiate-investment`, payload);

    // Check if the response status is in the successful range (200-299)
    if (res.status >= 200 && res.status < 300) {
      // Parse the JSON response and return it
      res = await res.json();
      return res;
    }

    // If the response status is not successful, parse the error message and throw an error
    const { message } = await res.json();
    throw new Error(message ?? "Something went wrong");
  },
};

export default walletService;

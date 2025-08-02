import { useState, useEffect } from 'react';
import { useCancellablePromise } from '../helpers/promiseHandler'; // Import the custom hook for cancellable promises
import { Fetch } from '../helpers/fetchWrapper'; // Import the custom fetch wrapper for API calls

const STATUS = {
  LOADING: 'loading', // Status for loading state
  SUCCESS: 'success', // Status for successful API response
  ERROR: 'error', // Status for error state
};

const paymentService = {
  _url: `${process.env.NEXT_PUBLIC_PAYMENT_URL}`, // Base URL for the payment API

  // Function to fetch all payouts with optional search and pagination
  GetAllPayouts(searchQuery, fetch) {
    // State to store payout data and total items
    const [payouts, setPayouts] = useState({
      payouts: [],
      totalItems: 0,
    });
    // Using cancellable promise to handle the fetch request
    const { cancellablePromise } = useCancellablePromise();
    // State to manage the loading status of payouts
    const [payoutStatus, setPayoutStatus] = useState(STATUS.LOADING);

    useEffect(() => {
      // Set the loading state before fetching payouts
      setPayoutStatus(STATUS.LOADING);
      // Call the API method to get all payouts, handling success or error
      cancellablePromise(this.getAllPayouts(searchQuery))
        .then(res => {
          // Set the payouts data with the fetched result
          setPayouts(() => res);
          // Set the status to success after successful data fetch
          setPayoutStatus(STATUS.SUCCESS);
        })
        .catch(() => setPayoutStatus(STATUS.ERROR)); // Set status to error if the request fails
    }, [searchQuery, fetch]); // Re-run the effect when searchQuery or fetch changes

    // Return loading, error, and data for payouts
    return {
      payout_loading: payoutStatus === STATUS.LOADING,
      payout_error: payoutStatus === STATUS.ERROR,
      payout_data: payouts,
    };
  },

  // API call to get all payouts with search, pagination, and status filters
  async getAllPayouts({ page = 1, itemsPerPage = 10, searchText = '', getAll = false, status = '', userAccType = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-payouts?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&getAll=${getAll}&status=${status}&userAccType=${userAccType}`,
    );
    // Check if the response status is in the successful range
    if (res.status >= 200 && res.status < 300) {
      // Return the JSON data if the response is successful
      res = await res.json();
      return res;
    }
    // Throw an error if the response status indicates failure
    const { message } = await res.json();
    throw new Error(message ?? 'Something Went Wrong');
  },

  // API call to handle a payout request with a given ID and payload
  async handlePayoutRequest(payoutId, payload) {
    let res = await Fetch.patch(`${this._url}/handle-payout-request/${payoutId}`, payload);
    // Check if the response status is in the successful range
    if (res.status >= 200 && res.status < 300) {
      // Return the JSON data if the response is successful
      res = await res.json();
      return res;
    }
    // Throw an error if the response status indicates failure
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },
};

export default paymentService; // Export the payment service for use in other parts of the app

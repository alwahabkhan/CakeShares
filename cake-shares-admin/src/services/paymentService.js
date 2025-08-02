import { useCancellablePromise } from '@/helpers/promiseHandler';
import { Fetch } from '../helpers/fetchWrapper';
import { useEffect, useState } from 'react';

// Defining possible states for the payment process (loading, success, error)
const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// The paymentService object contains methods for handling various payment-related operations.
const paymentService = {
  _url: `${process.env.NEXT_PUBLIC_PAYMENT_URL}`, // Base URL for payment API

  // Method to fetch all customer cards
  GetAllCards() {
    const [cards, setCards] = useState([]); // State to store the list of cards
    const { cancellablePromise } = useCancellablePromise(); // Hook to handle cancellable promises
    const [status, setStatus] = useState(STATUS.LOADING); // State to manage loading, success, or error status

    // useEffect hook to initiate the API call when the component mounts
    useEffect(() => {
      setStatus(STATUS.LOADING); // Set status to loading when starting the API request
      cancellablePromise(this.listCustomerCards()) // Call the API to fetch the list of cards
        .then(res => {
          setCards(() => res); // Set the cards data upon successful response
          setStatus(STATUS.SUCCESS); // Set status to success
        })
        .catch(() => setStatus(STATUS.SUCCESS)); // Set status to success even if there's an error
    }, []); // Empty dependency array ensures this effect runs once when the component mounts

    // Returning the loading status, error status, and the data (cards)
    return {
      cards_loading: status === STATUS.LOADING, // Return true if loading
      cards_error: status === STATUS.ERROR, // Return true if there's an error
      cards_data: cards, // Return the cards data
    };
  },

  // Method to fetch Stripe configuration details
  async getStripeConfig() {
    let res = await Fetch.get(`${this._url}/stripe-config`); // Make GET request to fetch Stripe configuration
    if (res.status >= 200 && res.status < 300) { // If the response status is within the success range
      res = await res.json(); // Parse the JSON response
      return res; // Return the parsed response
    }
    const { message } = await res.json(); // Parse the error message if the response is not successful
    throw new Error(message ?? 'Something went wrong'); // Throw an error with the message
  },

  // Method to create a payment intent
  async createPaymentIntent(payload) {
    let res = await Fetch.post(`${this._url}/create-payment-intent`, payload); // Make POST request to create payment intent
    if (res.status >= 200 && res.status < 300) { // If the response status is within the success range
      res = await res.json(); // Parse the JSON response
      return res; // Return the parsed response
    }
    const { message } = await res.json(); // Parse the error message if the response is not successful
    throw new Error(message ?? 'Something went wrong'); // Throw an error with the message
  },

  // Method to list all customer cards
  async listCustomerCards(payload) {
    let res = await Fetch.get(`${this._url}/list-cards`, payload); // Make GET request to fetch customer cards
    if (res.status >= 200 && res.status < 300) { // If the response status is within the success range
      res = await res.json(); // Parse the JSON response
      return res.data; // Return the data (list of cards)
    }
    const { message } = await res.json(); // Parse the error message if the response is not successful
    throw new Error(message ?? 'Something went wrong'); // Throw an error with the message
  },

  // Method to request a payout
  async requestPayout(payload) {
    let res = await Fetch.post(`${this._url}/request-payout`, payload); // Make POST request to request payout
    if (res.status >= 200 && res.status < 300) { // If the response status is within the success range
      res = await res.json(); // Parse the JSON response
      return res; // Return the parsed response
    }
    const { message } = await res.json(); // Parse the error message if the response is not successful
    throw new Error(message ?? 'Something went wrong'); // Throw an error with the message
  },
};

// Export the paymentService object for use in other parts of the application
export default paymentService;

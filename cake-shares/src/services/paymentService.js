import { useCancellablePromise } from '@/helpers/promiseHandler'; // Import helper for handling cancellable promises
import { Fetch } from '../helpers/fetchWrapper'; // Import Fetch helper for making API calls
import { useEffect, useState } from 'react'; // Import React hooks for state and side effects

const STATUS = { // Enum-like object for tracking the status of requests
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

const paymentService = { // Payment service object containing all the payment-related methods
  _url: `${process.env.NEXT_PUBLIC_PAYMENT_URL}`, // Base URL for API calls

  // Function to get all customer cards
  GetAllCards() {
    const [cards, setCards] = useState([]); // State to store customer cards
    const { cancellablePromise } = useCancellablePromise(); // Using cancellable promise helper
    const [status, setStatus] = useState(STATUS.LOADING); // State to track request status

    useEffect(() => { // Effect hook for fetching data when component mounts
      setStatus(STATUS.LOADING); // Set loading status before making the request
      cancellablePromise(this.listCustomerCards()) // Make API call to get the cards
        .then(res => {
          setCards(() => res); // Set the fetched cards data
          setStatus(STATUS.SUCCESS); // Set success status after fetching data
        })
        .catch(() => setStatus(STATUS.SUCCESS)); // In case of error, set status as success (so that the error can be handled separately)
    }, []); // Empty dependency array means the effect runs only once when the component mounts

    return { // Return state values to the component
      cards_loading: status === STATUS.LOADING, // Track if the cards are still loading
      cards_error: status === STATUS.ERROR, // Track if there was an error
      cards_data: cards, // Cards data fetched from the API
    };
  },

  // Function to fetch Stripe configuration
  async getStripeConfig() {
    let res = await Fetch.get(`${this._url}/stripe-config`); // Make API call to fetch Stripe configuration
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res; // Return the response data
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Function to create a payment intent
  async createPaymentIntent(payload) {
    let res = await Fetch.post(`${this._url}/create-payment-intent`, payload); // Make API call to create a payment intent
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res; // Return the response data
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Function to list all customer cards
  async listCustomerCards(payload) {
    let res = await Fetch.get(`${this._url}/list-cards`, payload); // Make API call to list customer cards
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res.data; // Return the data containing the customer cards
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Function to request a payout
  async requestPayout(payload) {
    let res = await Fetch.post(`${this._url}/request-payout`, payload); // Make API call to request a payout
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res; // Return the response data
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Function to download a statement
  async downloadStatement(payload) {
    let res = await Fetch.post(`${this._url}/download-statement`, payload); // Make API call to download a statement

    const blob = await res.blob(); // Convert the response to a Blob
    const url = window.URL.createObjectURL(new Blob([blob])); // Create a URL for the Blob
    const link = document.createElement('a'); // Create a link element to trigger the download
    link.href = url; // Set the href to the Blob URL
    link.setAttribute('download', 'statement.xlsx'); // Set the download attribute to specify the file name
    document.body.appendChild(link); // Append the link to the body
    link.click(); // Simulate a click on the link to trigger the download
    link.parentNode.removeChild(link); // Remove the link element from the DOM
  },
};

export default paymentService; // Export the payment service object

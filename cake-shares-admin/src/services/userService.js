import { Fetch } from '../helpers/fetchWrapper'; // Import custom Fetch helper for API requests
import { useEffect, useState } from 'react'; // Import React hooks for component state and effects
import { useCancellablePromise } from '@/helpers/promiseHandler'; // Import cancellable promise handler

// Define possible status values for async operations
const STATUS = {
  LOADING: 'loading', // Status when data is loading
  SUCCESS: 'success', // Status when data is successfully fetched
  ERROR: 'error', // Status when there's an error
};

// Define userService object to handle user-related API requests
const userService = {
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`, // Base URL for the API, fetched from environment variables

  // Login function to authenticate a user
  async login({ username = '', password = '', type = '', sellerType }) {
    let res = await Fetch.post(`${this._url}/login`, { // Make a POST request to login
      username,
      password,
      type,
      sellerType,
    });
    if (res.status >= 200 && res.status < 300) { // If request is successful
      res = await res.json(); // Parse response JSON
      return res; // Return the response data
    }
    const { message } = await res.json(); // Parse the error message
    throw new Error(message ?? 'Something went wrong'); // Throw an error if not successful
  },

  // Function to update user information
  async update(payload, id) {
    let res = await Fetch.put(`${this._url}/update-chunk-info/${id}`, payload); // PUT request to update data
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to request KYC (Know Your Customer) update
  async updateKyc(payload) {
    let res = await Fetch.post(`${this._url}/request-kyc`, payload); // POST request for KYC update
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to upload media (e.g., images or files)
  async uploadMedia(payload, id) {
    let res = await Fetch.upload(`${this._url}/update-chunk-info/${id}`, 'PUT', payload); // PUT request for uploading media
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to add inheritance information
  async addInheritance(payload) {
    let res = await Fetch.put(`${this._url}/update-chunk-info`, payload); // PUT request to add inheritance info
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to delete inheritance information
  async deleteInheritance(id) {
    let res = await Fetch.delete(`${this._url}/delete-inhertance/${id}`); // DELETE request to remove inheritance
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to register a new user
  async createUser(payload) {
    let res = await Fetch.upload(`${this._url}/registeration`, 'POST', payload); // POST request for user registration
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to update a user's password
  async updatePassword(payload, id) {
    let res = await Fetch.patch(`${this._url}/update-password/${id}`, payload); // PATCH request to update password
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to fetch current logged-in admin's details
  async getCurrentAdmin() {
    let res = await Fetch.get(`${this._url}/me`); // GET request for current admin info
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to log out the current user
  async logout() {
    let res = await Fetch.delete(`${this._url}/logout`); // DELETE request for logging out
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to fetch all transactions, with pagination and filtering options
  GetAllTransactions(searchQuery, fetch) {
    const [transactions, setTransactions] = useState({
      transactions: [], // Store the fetched transactions
      totalItems: 0, // Store the total number of items for pagination
    });
    const { cancellablePromise } = useCancellablePromise(); // Handle cancellable promises
    const [transactionStatus, setTransactionStatus] = useState(STATUS.LOADING); // Manage the loading state
    useEffect(() => {
      setTransactionStatus(STATUS.LOADING); // Set loading status before fetching
      cancellablePromise(this.getAllTransactions(searchQuery)) // Fetch all transactions
        .then(res => {
          setTransactions(() => res); // Update state with fetched transactions
          setTransactionStatus(STATUS.SUCCESS); // Set status to success once fetched
        })
        .catch(() => setTransactionStatus(STATUS.ERROR)); // Handle error if fetch fails
    }, [searchQuery, fetch]); // Re-fetch data when searchQuery or fetch changes
    return {
      transactions_loading: transactionStatus === STATUS.LOADING, // Return loading state
      transactions_error: transactionStatus === STATUS.ERROR, // Return error state
      transactions_data: transactions, // Return fetched transactions data
    };
  },

  // Function to fetch all transactions based on provided filters
  async getAllTransactions({
    page = 1,
    itemsPerPage = 10,
    status = '',
    searchText = '',
    type = '',
    startDate = '',
    endDate = '',
  }) {
    let res = await Fetch.get(
      `${this._url}/get-all-transactions?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&type=${type}&startDate=${startDate}&endDate=${endDate}`,
    ); // GET request to fetch transactions
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return {
        transactions: res.items, // Return the list of transactions
        totalItems: res.totalItems, // Return the total number of items for pagination
      };
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something Went Wrong');
  },

  // Function to fetch all products (wallet details)
  GetAllProducts(fetch) {
    const [walletDetails, setWalletDetails] = useState(); // Store wallet details
    const { cancellablePromise } = useCancellablePromise(); // Handle cancellable promises
    const [status, setStatus] = useState(STATUS.LOADING); // Manage loading state
    useEffect(() => {
      setStatus(STATUS.LOADING); // Set loading state before fetching
      cancellablePromise(this.getWalletDetails()) // Fetch wallet details
        .then(res => {
          setWalletDetails(() => res); // Update state with fetched wallet details
          setStatus(STATUS.SUCCESS); // Set success status once fetched
        })
        .catch(() => setStatus(STATUS.ERROR)); // Handle error if fetch fails
    }, [fetch]); // Re-fetch data when fetch changes
    return {
      walletDetails_loading: productStatus === STATUS.LOADING, // Return loading state for wallet details
      walletDetails_error: productStatus === STATUS.ERROR, // Return error state for wallet details
      walletDetails_data: walletDetails, // Return fetched wallet details
    };
  },

  // Function to fetch wallet details
  async getWalletDetails() {
    let res = await Fetch.get(`${this._url}/get-wallet-details`); // GET request to fetch wallet details
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return {
        walletDetails: res, // Return the wallet details
      };
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to fetch wallet details without parameters
  GetWalletDetails() {
    const [wallet, setWallet] = useState(); // Store wallet data
    const { cancellablePromise } = useCancellablePromise(); // Handle cancellable promises
    const [status, setStatus] = useState(STATUS.LOADING); // Manage loading state
    useEffect(() => {
      setStatus(STATUS.LOADING); // Set loading state before fetching
      cancellablePromise(this.getWalletDetails()) // Fetch wallet details
        .then(res => {
          setWallet(() => res); // Update state with fetched wallet details
          setStatus(STATUS.SUCCESS); // Set success status once fetched
        })
        .catch(() => setStatus(STATUS.ERROR)); // Handle error if fetch fails
    }, []); // Fetch only once on component mount
    return {
      wallet_loading: status === STATUS.LOADING, // Return loading state
      wallet_error: status === STATUS.ERROR ? status : '', // Return error state if any
      wallet_Details: wallet, // Return fetched wallet details
    };
  },

  // Function to fetch wallet details again (duplicate function)
  async getWalletDetails() {
    let res = await Fetch.get(`${this._url}/get-wallet-details`); // GET request to fetch wallet details
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return {
        wallet: res, // Return wallet data
      };
    }
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },
};

export default userService; // Export the userService object for use in other parts of the application

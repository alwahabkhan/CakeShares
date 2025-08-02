import { useEffect, useState } from 'react';
import { Fetch } from '../helpers/fetchWrapper';  // Importing the Fetch helper to make API requests
import { useCancellablePromise } from '../helpers/promiseHandler';  // Importing custom hook for cancellable promises

const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Defining the userService object to contain all the necessary API interaction functions
const userService = {
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`,  // Base URL for the user service (stored in environment variables)

  /**
   * GetUsers function retrieves the list of users based on search query parameters
   */
  GetUsers(searchQuery, refetch) {
    const [users, setUsers] = useState({
      users: [],  // State for storing users data
      totalItems: 0,  // State for storing the total count of users
    });
    const { cancellablePromise } = useCancellablePromise();  // Custom hook to handle cancellable promises
    const [status, setStatus] = useState(STATUS.LOADING);  // State for tracking the loading status of the request

    useEffect(() => {
      setStatus(STATUS.LOADING);  // Set status to loading before starting the request
      cancellablePromise(this.getUsers(searchQuery))  // Make the API call to fetch users
        .then(res => {
          setUsers(() => res);  // Set the retrieved users data to state
          setStatus(STATUS.SUCCESS);  // Set status to success if data is fetched
        })
        .catch(() => setStatus(STATUS.ERROR));  // Set status to error if an error occurs
    }, [
      searchQuery?.searchText,  // Dependency array for useEffect, ensures the effect re-runs when any of these values change
      searchQuery?.page,
      searchQuery?.pageSize,
      searchQuery?.filterRoles,
      searchQuery?.startDate,
      searchQuery?.endDate,
      refetch,  // To trigger the effect again if refetch is updated
    ]);

    return {
      users_loading: status === STATUS.LOADING,  // Return loading state
      users_error: status === STATUS.ERROR ? status : '',  // Return error state if any
      users_data: users,  // Return the users data
    };
  },

  /**
   * Health check function to check the server health status
   */
  async health() {
    const res = await Fetch.get(`${this._url}/health`);  // Fetch health status from the API
    if (res.status >= 200 && res.status < 300) {
      return res;  // If status is okay, return the response
    }
    const { message } = await res.json();  // If not, throw an error with the message from the response
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Login function to authenticate a user
   */
  async login(payload) {
    let res = await Fetch.post(`${this._url}/login`, payload);  // Send login request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse the response if successful
      return res;  // Return the response
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Google login function to authenticate a user with Google OAuth
   */
  async googleLogin(payload) {
    let res = await Fetch.post(`${this._url}/google-login`, payload);  // Send Google login request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Update user information
   */
  async update(payload, id) {
    let res = await Fetch.put(`${this._url}/update-chunk-info/${id}`, payload);  // Send PUT request to update data
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Create a bank record for a user
   */
  async createBank(payload, id) {
    let res = await Fetch.post(`${this._url}/create-bank/${id}`, payload);  // Send POST request to create bank record
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Upload media (e.g., image, file) for the user
   */
  async uploadMedia(payload, id) {
    let res = await Fetch.upload(`${this._url}/update-chunk-info/${id}`, 'PUT', payload);  // Upload media using PUT method
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Add inheritance information
   */
  async addInheritance(payload) {
    let res = await Fetch.put(`${this._url}/update-chunk-info`, payload);  // Send PUT request to update inheritance
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Delete inheritance record
   */
  async deleteInheritance(id) {
    let res = await Fetch.delete(`${this._url}/delete-inheritance/${id}`);  // Send DELETE request to remove inheritance
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  // Register a new user
  async createUser(payload) {
    let res = await Fetch.upload(`${this._url}/registration`, 'POST', payload);  // Send registration request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  // Update user password
  async updatePassword(payload, id) {
    let res = await Fetch.patch(`${this._url}/update-password/${id}`, payload);  // Send PATCH request to update password
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  // Logout user
  async logout() {
    let res = await Fetch.delete(`${this._url}/logout`);  // Send DELETE request to log out the user
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  // Get current admin information
  async getCurrentAdmin() {
    let res = await Fetch.get(`${this._url}/me`);  // Send GET request to retrieve current admin info
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  // Get a single user profile by ID
  async getUserProfile(id) {
    let res = await Fetch.get(`${this._url}/get-single-user/${id}`);  // Send GET request to retrieve user profile
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return res;
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * GetAllTransactions retrieves transaction data based on search query parameters
   */
  GetAllTransactions(searchQuery, fetch) {
    const [transactions, setTransactions] = useState({
      transactions: [],  // State for storing transactions data
      totalItems: 0,  // State for storing total count of transactions
    });
    const { cancellablePromise } = useCancellablePromise();  // Custom hook for cancellable promises
    const [transactionStatus, setTransactionStatus] = useState(STATUS.LOADING);  // State for loading status of transactions

    useEffect(() => {
      setTransactionStatus(STATUS.LOADING);  // Set status to loading before starting the request
      cancellablePromise(this.getAllTransactions(searchQuery))  // Make the API call to fetch transactions
        .then(res => {
          setTransactions(() => res);  // Set the retrieved transactions data to state
          setTransactionStatus(STATUS.SUCCESS);  // Set status to success if data is fetched
        })
        .catch(() => setTransactionStatus(STATUS.ERROR));  // Set status to error if an error occurs
    }, [searchQuery, fetch]);  // Dependencies for the useEffect

    return {
      transactions_loading: transactionStatus === STATUS.LOADING,  // Return loading state
      transactions_error: transactionStatus === STATUS.ERROR,  // Return error state
      transactions_data: transactions,  // Return transactions data
    };
  },

  // Function to fetch all transactions with search query parameters
  async getAllTransactions({
    page = 1,
    itemsPerPage = 10,
    status = '',
    searchText = '',
    type = '',
    startDate = '',
    endDate = '',
    getAll = false,
  }) {
    let res = await Fetch.get(
      `${this._url}/get-all-transactions?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&type=${type}&startDate=${startDate}&endDate=${endDate}&getAll=${getAll}`,
    );  // Fetch transactions with query params
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return {
        transactions: res.items,  // Return transactions items
        totalItems: res.totalItems,  // Return total number of transactions
      };
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something Went Wrong');
  },

  /**
   * GetWalletDetails function retrieves the wallet details
   */
  GetWalletDetails() {
    const [wallet, setWallet] = useState();  // State to store wallet details
    const { cancellablePromise } = useCancellablePromise();  // Custom hook to handle cancellable promises
    const [status, setStatus] = useState(STATUS.LOADING);  // State for tracking loading status

    useEffect(() => {
      setStatus(STATUS.LOADING);  // Set status to loading before starting the request
      cancellablePromise(this.getWalletDetails())  // Fetch wallet details
        .then(res => {
          setWallet(() => res);  // Set the retrieved wallet details to state
          setStatus(STATUS.SUCCESS);  // Set status to success if data is fetched
        })
        .catch(() => setStatus(STATUS.ERROR));  // Set status to error if an error occurs
    }, []);  // Empty dependency array to call effect only once

    return {
      wallet_loading: status === STATUS.LOADING,  // Return loading state
      wallet_error: status === STATUS.ERROR ? status : '',  // Return error state if any
      wallet_Details: wallet,  // Return the wallet details
    };
  },

  /**
   * Get the wallet details
   */
  async getWalletDetails() {
    let res = await Fetch.get(`${this._url}/get-wallet-details`);  // Fetch wallet details from the API
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return {
        wallet: res,  // Return wallet data
      };
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },

  /**
   * Update bank information in the user's wallet
   */
  async updateBankInfo(id, payload) {
    let res = await Fetch.put(`${this._url}/update-bank-info/${id}`, payload);  // Send PUT request to update bank info
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();  // Parse and return the response if successful
      return {
        wallet: res,  // Return wallet data with updated information
      };
    }
    const { message } = await res.json();  // If not successful, throw an error with the message
    throw new Error(message ?? 'Something went wrong');
  },
};
export default userService;

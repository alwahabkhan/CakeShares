import { useState, useEffect } from 'react';
import { useCancellablePromise } from '../helpers/promiseHandler';
import { Fetch } from '../helpers/fetchWrapper';

// Defining constants for different loading statuses
const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// User service to handle various user-related API calls
const userService = {
  // The base URL for user-related API calls, fetched from environment variables
  _url: `${process.env.NEXT_PUBLIC_USER_URL}`,

  // Function to get all users based on a search query
  GetAllUsers(searchQuery, fetch) {
    // State for storing user data and loading status
    const [users, setUsers] = useState({
      users: [],
    });
    
    // Handling cancellable promises for safe API calls
    const { cancellablePromise } = useCancellablePromise();
    
    // State for storing the status of the API request (loading, success, or error)
    const [userStatus, setUserStatus] = useState(STATUS.LOADING);

    // useEffect hook to trigger API call when search query or fetch function changes
    useEffect(() => {
      setUserStatus(STATUS.LOADING); // Set the status to loading
      // Initiate the cancellable promise for fetching users
      cancellablePromise(this.getAllUsers(searchQuery))
        .then(res => {
          setUsers(() => res); // Update the state with the fetched data
          setUserStatus(STATUS.SUCCESS); // Update the status to success
        })
        .catch(() => setUserStatus(STATUS.ERROR)); // In case of error, update the status to error
    }, [searchQuery, fetch]); // Dependencies are searchQuery and fetch

    // Return the current loading/error status and the fetched user data
    return {
      user_loading: userStatus === STATUS.LOADING,
      user_error: userStatus === STATUS.ERROR,
      user_data: users,
    };
  },

  // Function to get all users with specific filters
  async getAllUsers({
    page = 1,
    itemsPerPage = 10,
    startDate = '',
    endDate = '',
    searchText = '',
    type = 'Buyer',
    kycLevel = '',
    status = '',
    accType = '',
  }) {
    // Sending a GET request to fetch users with the given parameters
    let res = await Fetch.get(
      `${this._url}/get-all-users?page=${page}&itemsPerPage=${itemsPerPage}&startDate=${startDate}&endDate=${endDate}&searchText=${searchText}&type=${type}&kycLevel=${kycLevel}&status=${status}&accType=${accType}`,
    );
    
    // If the response is successful (status code 2xx)
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the response JSON
      return res; // Return the response data
    }
    // If not successful, throw an error with the message from the response
    const { message } = await res.json();
    throw new Error(message ?? 'Something Went Wrong');
  },

  // Function to update a user by their ID with the given payload
  async updateUser(userId, payload) {
    // Sending a PUT request to update the user
    let res = await Fetch.upload(`${this._url}/update-user/${userId}`, 'PUT', payload);
    
    // If the response is successful (status code 2xx)
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse the response JSON
      return res; // Return the response data
    }
    // If not successful, throw an error with the message from the response
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // Function to delete a user by their ID
  async deleteUser(id) {
    // Sending a DELETE request to remove the user
    let res = await Fetch.delete(`${this._url}/delete-user/${id}`);
    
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

// Export the userService object for use in other parts of the app
export default userService;

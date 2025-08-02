/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useState } from 'react';
import { Fetch } from '../helpers/fetchWrapper';
import { useCancellablePromise } from '../helpers/promiseHandler';

const STATUS = {
  LOADING: 'loading',  // Status when data is being loaded
  SUCCESS: 'success',  // Status when data has been successfully loaded
  ERROR: 'error',      // Status when there is an error in data loading
};

const categoryService = {
  _url: `${process.env.NEXT_PUBLIC_PRODUCT_URL}`, // URL to fetch product categories, from environment variable

  // Function to get all categories with a search query and fetch logic
  GetAllCategories(searchQuery, fetch) {
    // State to hold categories data and the total number of items
    const [categories, setCategories] = useState({
      categories: [],
      totalItems: 0,
    });
    
    const { cancellablePromise } = useCancellablePromise(); // Custom hook to handle cancellable promises
    const [categoryStatus, setCategoryStatus] = useState(STATUS.LOADING); // State to track the status (loading, success, error)
    
    useEffect(() => {
      setCategoryStatus(STATUS.LOADING); // Set loading status on component mount or when dependencies change
      cancellablePromise(this.getAllCategories(searchQuery)) // Call the function to fetch all categories
        .then(res => {
          setCategories(() => res); // Set the categories data on successful response
          setCategoryStatus(STATUS.SUCCESS); // Set success status
        })
        .catch(() => setCategoryStatus(STATUS.ERROR)); // Set error status on failure
    }, [searchQuery?.itemsPerPage ? JSON.stringify(searchQuery) : searchQuery, fetch]); // Dependency array ensures effect runs on searchQuery or fetch change
    
    // Return the loading state, error state, and the categories data
    return {
      categories_loading: categoryStatus === STATUS.LOADING,
      categories_error: categoryStatus === STATUS.ERROR,
      categories_data: categories,
    };
  },

  // Async function to fetch all categories from the server
  async getAllCategories({ page = 1, itemsPerPage = 10, getAll = false, searchText = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-categories?page=${page}&itemsPerPage=${itemsPerPage}&getAll=${getAll}&searchText=${searchText}`,
    );
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON if the request is successful
      return res; // Return the categories data
    }
    const { message } = await res.json(); // Extract error message from the response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if something went wrong
  },

  // Async function to create a new category
  async createCategory(payload, isFile) {
    const url = `${this._url}`;
    let res;
    if (isFile) {
      // If the payload contains a file, use the upload function
      res = await Fetch.upload(`${url}/create-category`, 'POST', payload);
    } else {
      // Otherwise, use the regular POST request to create a category
      res = await Fetch.post(`${url}/create-category`, payload);
    }
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON if the request is successful
      return res; // Return the created category data
    }
    const { message } = await res.json(); // Extract error message from the response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if something went wrong
  },

  // Async function to update an existing category by ID
  async updateCategory(id, payload, isFile) {
    const url = `${this._url}`;
    let res;
    if (isFile) {
      // If the payload contains a file, use the upload function
      res = await Fetch.upload(`${url}/update-category/${id}`, 'PUT', payload);
    } else {
      // Otherwise, use the regular PUT request to update the category
      res = await Fetch.put(`${url}/update-category/${id}`, payload);
    }
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON if the request is successful
      return res; // Return the updated category data
    }
    const { message } = await res.json(); // Extract error message from the response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if something went wrong
  },
};

export default categoryService; // Export the categoryService for use in other parts of the app

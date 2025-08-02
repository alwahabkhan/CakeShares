/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useState } from 'react';
import { Fetch } from '../helpers/fetchWrapper';
import { useCancellablePromise } from '@/helpers/promiseHandler';

// Status constants to track request state
const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

const categoryService = {
  // Base URL for category-related API requests
  _url: `${process.env.NEXT_PUBLIC_PRODUCT_URL}`,

  // React Hook to get all categories with a search query
  GetAllCategories(searchQuery, fetch) {
    // State to store category data and total items
    const [categories, setCategories] = useState({
      categories: [],
      totalItems: 0,
    });

    // Custom hook to create a cancellable promise
    const { cancellablePromise } = useCancellablePromise();

    // State to manage the loading/error/success status
    const [categoryStatus, setCategoryStatus] = useState(STATUS.LOADING);

    // useEffect to trigger fetching when searchQuery or fetch changes
    useEffect(() => {
      setCategoryStatus(STATUS.LOADING);

      // Fetch all categories and handle response or error
      cancellablePromise(this.getAllCategories(searchQuery))
        .then(res => {
          setCategories(() => res); // Set fetched categories
          setCategoryStatus(STATUS.SUCCESS); // Update status to success
        })
        .catch(() => setCategoryStatus(STATUS.ERROR)); // Set status to error on failure
    }, [searchQuery?.itemsPerPage ? JSON.stringify(searchQuery) : searchQuery, fetch]);

    // Return category data and status flags
    return {
      categories_loading: categoryStatus === STATUS.LOADING,
      categories_error: categoryStatus === STATUS.ERROR,
      categories_data: categories,
    };
  },

  // Async function to fetch all categories from the API
  async getAllCategories({ page = 1, itemsPerPage = 10, getAll = false, searchText = '' }) {
    // Make GET request to fetch categories based on provided params
    let res = await Fetch.get(
      `${this._url}/get-all-categories?page=${page}&itemsPerPage=${itemsPerPage}&getAll=${getAll}&searchText=${searchText}`,
    );

    // If successful response, parse and return JSON
    if (res.status >= 200 && res.status < 300) {
      res = await res.json();
      return res;
    }

    // On error, extract message and throw error
    const { message } = await res.json();
    throw new Error(message ?? 'Something Went Wrong');
  },
};

export default categoryService;

import { useEffect, useState } from 'react';
import { Fetch } from '../helpers/fetchWrapper'; // Fetch helper for API requests
import { useCancellablePromise } from '@/helpers/promiseHandler'; // Custom hook for handling cancellable promises

const STATUS = {
  LOADING: 'loading', // Loading state for categories fetch
  SUCCESS: 'success', // Success state after fetching categories
  ERROR: 'error', // Error state when something goes wrong
};

// 🔹 API Service
const categoryService = {
  _url: process.env.NEXT_PUBLIC_PRODUCT_URL, // Base URL for the product API

  // Function to fetch all categories from the API
  async getAllCategories({ page = 1, itemsPerPage = 10, getAll = false, searchText = '' }) {
    try {
      // Fetch categories from the API using the Fetch helper
      const res = await Fetch.get(
        `${this._url}/get-all-categories?page=${page}&itemsPerPage=${itemsPerPage}&getAll=${getAll}&searchText=${searchText}`,
      );

      // Check if the response is successful (status code 2xx)
      if (res.status >= 200 && res.status < 300) {
        return await res.json(); // Return the response data as JSON
      }
      // If the response is not successful, throw an error
      throw new Error("Failed to fetch categories");
    } catch (error) {
      // Log and throw an error if something goes wrong during the fetch
      console.error("API error:", error);
      throw new Error(error.message ?? "Something went wrong");
    }
  },
};

// 🔹 Custom Hook
const useCategories = (searchQuery) => {
  // State to store categories data and loading/error status
  const [categories, setCategories] = useState({ categories: [], totalItems: 0 });
  const [categoryStatus, setCategoryStatus] = useState(STATUS.LOADING);
  const { cancellablePromise } = useCancellablePromise(); // Hook for cancellable promises

  useEffect(() => {
    // Function to fetch categories from the API
    const fetchCategories = async () => {
      try {
        setCategoryStatus(STATUS.LOADING); // Set the loading state before fetching
        const res = await cancellablePromise(categoryService.getAllCategories(searchQuery)); // Get categories using the cancellable promise

        // Check if the response contains valid data
        if (res?.items?.length > 0) {
          setCategories({ categories: res.items, totalItems: res.totalItems }); // Update categories state with the fetched data
          setCategoryStatus(STATUS.SUCCESS); // Set the success state
        } else {
          setCategories({ categories: [], totalItems: 0 }); // Set categories to an empty array if no data found
          setCategoryStatus(STATUS.ERROR); // Set the error state if no categories found
        }
      } catch (error) {
        console.error("Error fetching categories:", error); // Log the error
        setCategoryStatus(STATUS.ERROR); // Set the error state if an error occurs
      }
    };

    fetchCategories(); // Call the fetch function

  }, [JSON.stringify(searchQuery)]); // Dependency array ensures the effect runs only when searchQuery changes

  // Return loading, error, and data state for categories
  return {
    categories_loading: categoryStatus === STATUS.LOADING, // Boolean to check if categories are loading
    categories_error: categoryStatus === STATUS.ERROR, // Boolean to check if there's an error
    categories_data: categories, // Categories data
  };
};

// Export the category service and custom hook
export { categoryService, useCategories };

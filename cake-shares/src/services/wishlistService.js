import { useCancellablePromise } from '@/helpers/promiseHandler';  // Custom hook for cancellable promises
import { Fetch } from '@/helpers/fetchWrapper';  // Fetch wrapper for API calls
import { useEffect, useState } from 'react';  // React hooks for component state and side effects

// Status constants for managing request states
const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

const wishlistService = {
  // Base URL for product-related API requests
  _url: `${process.env.NEXT_PUBLIC_PRODUCT_URL}`,

  /**
   * Hook to fetch user's wishlist
   * @param {string} userId - The ID of the user whose wishlist is being fetched.
   * @returns {Object} - An object containing loading status, error status, and the wishlist data.
   */
  GetWishlist(userId) {
    const [wishlist, setWishlist] = useState([]);  // State to store the wishlist
    const { cancellablePromise } = useCancellablePromise();  // Hook for cancellable promises
    const [status, setStatus] = useState(STATUS.LOADING);  // State for request status

    // Effect to fetch the wishlist when the component mounts or userId changes
    useEffect(() => {
      if (!userId) return;  // Return early if no userId is provided

      setStatus(STATUS.LOADING);  // Set loading state
      cancellablePromise(this.fetchWishlist(userId))  // Call fetchWishlist with the userId
        .then(res => {
          setWishlist(() => res);  // Update wishlist state with the fetched data
          setStatus(STATUS.SUCCESS);  // Set success state
        })
        .catch(() => setStatus(STATUS.ERROR));  // Set error state if request fails
    }, [userId]);  // Depend on userId to trigger effect on change

    return {
      wishlist_loading: status === STATUS.LOADING,  // Loading state
      wishlist_error: status === STATUS.ERROR,  // Error state
      wishlist_data: wishlist,  // Wishlist data
    };
  },

  /**
   * Fetch the wishlist from the server for a specific user
   * @param {string} userId - The ID of the user whose wishlist is being fetched.
   * @returns {Object} - The wishlist data.
   * @throws {Error} - Throws an error if the request fails.
   */
  async fetchWishlist(userId) {
    if (!userId) throw new Error("User ID is required to fetch wishlist");

    let res = await Fetch.get(`${this._url}/wishlist/${userId}`);  // Send GET request to fetch wishlist
    if (res.status >= 200 && res.status < 300) {  // Check if the request was successful
      res = await res.json();  // Parse the response
      return res;
    }
    const { message } = await res.json();  // Parse the error message from response
    throw new Error(message ?? "Something went wrong");  // Throw error with message
  },

  /**
   * Check if a product exists in the user's wishlist
   * @param {string} productId - The ID of the product to check.
   * @param {string} userId - The ID of the user.
   * @returns {Object} - The response data indicating if the product is in the wishlist.
   * @throws {Error} - Throws an error if the request fails.
   */
  async fetchIfItemExists(productId, userId) {
    let res = await Fetch.post(`${this._url}/wishlist/isItemInWishlist`, { productId, userId });
    if (res.status >= 200 && res.status < 300) {  // Check if the request was successful
      res = await res.json();  // Parse the response
      return res;
    }
    const { message } = await res.json();  // Parse the error message from response
    throw new Error(message ?? 'Something went wrong');  // Throw error with message
  },

  /**
   * Add a product to the user's wishlist
   * @param {string} productId - The ID of the product to add.
   * @param {string} userId - The ID of the user.
   * @returns {Object} - The response data after successfully adding the product.
   * @throws {Error} - Throws an error if the request fails.
   */
  async addToWishlist(productId, userId) {
    let res = await Fetch.post(`${this._url}/wishlist/add`, { productId, userId });  // Send POST request to add product to wishlist
    if (res.status >= 200 && res.status < 300) {  // Check if the request was successful
      res = await res.json();  // Parse the response
      return res;
    }
    const { message } = await res.json();  // Parse the error message from response
    throw new Error(message ?? 'Something went wrong');  // Throw error with message
  },

  /**
   * Remove a product from the user's wishlist
   * @param {string} productId - The ID of the product to remove.
   * @param {string} userId - The ID of the user.
   * @returns {Object} - The response data after successfully removing the product.
   * @throws {Error} - Throws an error if the request fails.
   */
  async removeFromWishlist(productId, userId) {
    let res = await Fetch.post(`${this._url}/wishlist/remove`, { productId, userId });  // Send POST request to remove product from wishlist
    if (res.status >= 200 && res.status < 300) {  // Check if the request was successful
      res = await res.json();  // Parse the response
      return res;
    }
    const { message } = await res.json();  // Parse the error message from response
    throw new Error(message ?? 'Something went wrong');  // Throw error with message
  },
};

export default wishlistService;

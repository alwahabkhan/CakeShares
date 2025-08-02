import { useEffect, useState } from 'react'; // Import React hooks for state and side effects
import { Fetch } from '../helpers/fetchWrapper'; // Import Fetch helper for making API calls
import { useCancellablePromise } from '../helpers/promiseHandler'; // Import custom hook to handle cancellable promises
import { useContextHook } from 'use-context-hook'; // Import context hook to manage context state
import { AuthContext } from '@/context/authContext'; // Import authentication context

const STATUS = { // Enum-like object to track different status values
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

const productService = { // Product service object containing methods related to products and assets
  _url: `${process.env.NEXT_PUBLIC_PRODUCT_URL}`, // Base URL for product-related API requests

  /**
   * Hooks
   */

  // Get all products based on search query and user context
  GetProducts(searchQuery) {
    const [products, setProducts] = useState({
      recommendedProducts: [],
      popularProducts: [],
      priceRange: null,
    }); // State to hold products data
    const { user } = useContextHook(AuthContext, v => ({
      user: v.user,
    })); // Get user context for user-specific data
    const { cancellablePromise } = useCancellablePromise(); // Cancellable promise to avoid memory leaks
    const [status, setStatus] = useState(STATUS.LOADING); // State to track the loading status

    // Side effect to fetch products when searchQuery or user changes
    useEffect(() => {
      setStatus(STATUS.LOADING); // Set status to loading before the API call
      cancellablePromise(this.getProducts(searchQuery, user)) // Make API call to fetch products
        .then(res => {
          setProducts(() => res); // Set the fetched products data
          setStatus(STATUS.SUCCESS); // Set status to success once data is fetched
        })
        .catch(() => setStatus(STATUS.ERROR)); // Set status to error if the API call fails
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchQuery, user]); // Dependency array ensures effect runs when searchQuery or user changes

    return {
      products_loading: status === STATUS.LOADING, // Track if products are still loading
      products_error: status === STATUS.ERROR ? status : '', // Track if there was an error fetching products
      products_data: products, // Return the fetched products data
    };
  },

  // Get the user's assets based on search query and refetch trigger
  GetMyAssets(searchQuery, refetch) {
    const [assets, setAssets] = useState({
      assets: [],
      totalItems: 0,
    }); // State to hold assets data
    const { cancellablePromise } = useCancellablePromise(); // Cancellable promise for API call
    const [status, setStatus] = useState(STATUS.LOADING); // State to track loading status

    // Side effect to fetch assets when searchQuery, page, or refetch changes
    useEffect(() => {
      setStatus(STATUS.LOADING); // Set loading status before making the API call
      cancellablePromise(this.getAssets(searchQuery)) // Make API call to fetch assets
        .then(res => {
          setAssets(() => res); // Set the fetched assets data
          setStatus(STATUS.SUCCESS); // Set status to success after data is fetched
        })
        .catch(() => setStatus(STATUS.ERROR)); // Set status to error in case of failure
    }, [searchQuery?.searchText, searchQuery?.page, searchQuery?.pageSize, refetch]); // Dependencies to trigger the effect

    return {
      assets_loading: status === STATUS.LOADING, // Track if assets are still loading
      assets_error: status === STATUS.ERROR ? status : '', // Track if there was an error fetching assets
      assets_data: assets, // Return the fetched assets data
    };
  },

  // Health check API call to check the status of the service
  async health() {
    const res = await Fetch.get(`${this._url}/health`); // Make health check API call
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      return res; // Return the response if successful
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Get products based on search query, pagination, and user context
  async getProducts({ page = 1, pageSize = 10, category }, user) {
    console.log(user); // Log user data (for debugging purposes)
    let res = await Fetch.get(`${this._url}/products?itemsPerPage=${pageSize}&page=${page}&category=${category}&userID=${user._id}`); // Make API call to fetch products
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return {
        popularProducts: res.popularProducts.items, // Return popular products
        popularProductsHasNextPage: res.popularProducts.hasNextPage, // Return flag for next page of popular products
        advertisedProducts: res.advertisedProducts.items, // Return advertised products
        advertisedProductsHasNextPage: res.advertisedProducts.hasNextPage, // Return flag for next page of advertised products
        priceRange: res.priceRange, // Return price range data
        countries: res?.countries, // Return country data
      };
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Get product details by product ID
  async getProductDetail(id) {
    let res = await Fetch.get(`${this._url}/get-single-product/${id}`); // Make API call to get product details
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res; // Return the product details
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Get assets based on search query, pagination, and other filters
  async getAssets({ page, pageSize, getAll, searchText }) {
    let res = await Fetch.get(
      `${this._url}/get-all-assets?itemsPerPage=${pageSize}&page=${page}&searchText=${searchText}&getAll=${getAll}`, // API call to fetch assets
    );
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return {
        assets: res, // Return assets data
        totalItems: res.totalItems, // Return total items count
      };
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Get all user assets
  async getUserAssets() {
    let res = await Fetch.get(`${this._url}/get-all-assets`); // Make API call to fetch all user assets
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res; // Return the user assets data
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },

  // Search for products based on various filters
  async getSearchProducts({
    page = 1,
    itemsPerPage = 12,
    searchText = '',
    type,
    investmentType = '',
    kycLevel = '',
    minInvestment = '',
    maxInvestment = '',
    minBackers = '',
    minFundsRaised = '',
    maxAnnualCost = '',
    maxDaysLeft = '',
    country = '',
  }) {
    let res = await Fetch.get(
      `${this._url}/search-products?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&type=${type}&investmentType=${investmentType}&kycLevel=${kycLevel}&minInvestmentVolume=${minInvestment}&maxInvestmentVolume=${maxInvestment}&valueRaised=${minFundsRaised}&minimumBackers=${minBackers}&country=${country}&daysLeft=${maxDaysLeft}&maxAnnualCost=${maxAnnualCost}`, // API call to search products with various filters
    );
    if (res.status >= 200 && res.status < 300) { // Check if the response status is successful
      res = await res.json(); // Parse the JSON response
      return res; // Return the search results
    }
    const { message } = await res.json(); // Parse error message from the response
    throw new Error(message ?? 'Something went wrong'); // Throw an error if the request fails
  },
};

export default productService; // Export the product service object for use in other parts of the application

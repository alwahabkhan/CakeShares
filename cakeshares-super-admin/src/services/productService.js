import { useState, useEffect } from 'react'; // Import React hooks for state and effect management
import { useCancellablePromise } from '../helpers/promiseHandler'; // Custom hook to manage cancellable promises
import { Fetch } from '../helpers/fetchWrapper'; // Custom wrapper to handle fetch API requests

const STATUS = {
  LOADING: 'loading', // Represents loading state
  SUCCESS: 'success', // Represents success state
  ERROR: 'error', // Represents error state
};

const productService = {
  _url: `${process.env.NEXT_PUBLIC_PRODUCT_URL}`, // Base URL for the product API from environment variables

  // Fetch all products with optional search query and pagination
  GetAllProducts(searchQuery, fetch) {
    const [products, setProducts] = useState({
      products: [],
      totalItems: 0,
    });
    const { cancellablePromise } = useCancellablePromise(); // Use the cancellable promise hook
    const [productStatus, setProductStatus] = useState(STATUS.LOADING); // State to track the product status

    useEffect(() => {
      setProductStatus(STATUS.LOADING); // Set loading status before fetching products
      cancellablePromise(this.getAllProducts(searchQuery)) // Fetch products and handle promise
        .then(res => {
          setProducts(() => res); // Set the fetched products
          setProductStatus(STATUS.SUCCESS); // Set success status
        })
        .catch(() => setProductStatus(STATUS.ERROR)); // Set error status if the fetch fails
    }, [searchQuery, fetch]); // Effect runs when searchQuery or fetch changes

    // Return loading, error, and data states
    return {
      products_loading: productStatus === STATUS.LOADING,
      products_error: productStatus === STATUS.ERROR,
      products_data: products,
    };
  },

  // Fetch data for dashboard cards
  async getDashboardCards() {
    let res = await Fetch.get(`${this._url}/get-dashboard-cards`); // Make GET request to fetch dashboard cards
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Fetch all products with various filters like pagination, search, and dates
  async getAllProducts({
    page = 1,
    itemsPerPage = 10,
    searchText = '',
    startDate = '',
    endDate = '',
    status = '',
    accType = '',
    section = '',
    kycLevel = '',
  }) {
    let res = await Fetch.get(
      `${this._url}/get-all-products-super?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&startDate=${startDate}&endDate=${endDate}&status=${status}&accType=${accType}&section=${section}&kycLevel=${kycLevel}`,
    ); // Fetch products with various filters as query parameters
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Fetch all investments with optional search and date filters
  GetAllInvestments(searchQuery, fetch) {
    const [investments, setInvestments] = useState({
      investments: [],
      totalItems: 0,
    });
    const { cancellablePromise } = useCancellablePromise(); // Use the cancellable promise hook
    const [investmentStatus, setInvestmentStatus] = useState(STATUS.LOADING); // State to track investment status

    useEffect(() => {
      setInvestmentStatus(STATUS.LOADING); // Set loading status before fetching investments
      cancellablePromise(this.getAllInvestments(searchQuery)) // Fetch investments and handle promise
        .then(res => {
          setInvestments(() => res); // Set the fetched investments
          setInvestmentStatus(STATUS.SUCCESS); // Set success status
        })
        .catch(() => setInvestmentStatus(STATUS.ERROR)); // Set error status if the fetch fails
    }, [searchQuery, fetch]); // Effect runs when searchQuery or fetch changes

    // Return loading, error, and data states for investments
    return {
      investments_loading: investmentStatus === STATUS.LOADING,
      investments_error: investmentStatus === STATUS.ERROR,
      investments_data: investments,
    };
  },

  // Fetch all investments with pagination and filters
  async getAllInvestments({ page = 1, itemsPerPage = 10, searchText = '', startDate = '', endDate = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-investments-super?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&startDate=${startDate}&endDate=${endDate}`,
    ); // Fetch investments with query parameters
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Update user details with a given payload
  async updateUser(userId, payload) {
    let res = await Fetch.upload(`${this._url}/update-user/${userId}`, 'PUT', payload); // PUT request to update user data
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something went wrong'); // Throw error if status is not successful
  },

  // Create a new product with the given payload
  async createProduct(payload) {
    let res = await Fetch.upload(`${this._url}/create-product`, 'POST', payload); // POST request to create a new product
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Fetch details of a specific product using its ID
  async productDetails(id) {
    let res = await Fetch.get(`${this._url}/product-details/${id}`); // GET request for product details by ID
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res?.data; // Return product details data
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Update a product's details with a given payload
  async updateProduct(id, payload) {
    let res = await Fetch.upload(`${this._url}/update-product/${id}`, 'PUT', payload); // PUT request to update product data
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Manage product editing with a given payload
  async manageProductEdit(id, payload) {
    let res = await Fetch.patch(`${this._url}/manage-product-edit/${id}`, payload); // PATCH request to manage product edit
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Delete a product using its ID
  async deleteProduct(id) {
    let res = await Fetch.delete(`${this._url}/delete-product/${id}`); // DELETE request to remove product by ID
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },

  // Reject a product using its ID and a payload
  async rejectProduct(id, payload) {
    let res = await Fetch.put(`${this._url}/reject-product/${id}`, payload); // PUT request to reject product by ID
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse JSON response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if status is not successful
  },
};

export default productService; // Export the productService object for use in other components

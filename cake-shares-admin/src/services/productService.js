import { useEffect, useState } from 'react'; // React hooks for managing state and lifecycle methods
import { Fetch } from '../helpers/fetchWrapper'; // Importing a custom fetch helper
import { useCancellablePromise } from '@/helpers/promiseHandler'; // Custom hook to handle cancellable promises

// Defining possible states for the product fetching process (loading, success, error)
const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// The productService object contains methods for managing products in the application
const productService = {
  _url: `${process.env.NEXT_PUBLIC_PRODUCT_URL}`, // Base URL for product-related API

  // Method to add a new product
  async addProduct(payload) {
    let res = await Fetch.upload(`${this._url}/create-product`, 'POST', payload); // Uploading product data via POST request
    if (res.status >= 200 && res.status < 300) { // Check if the response is successful
      res = await res.json(); // Parse JSON response
      return res; // Return the parsed response
    }
    const { message } = await res.json(); // Parse the error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error if the request fails
  },

  // Method to fetch all products with search functionality
  GetAllProducts(searchQuery, fetch) {
    const [products, setProducts] = useState({
      products: [], // Initial state for products
      totalItems: 0, // Initial state for total items
    });
    const { cancellablePromise } = useCancellablePromise(); // Hook to handle cancellable promises
    const [productStatus, setProductStatus] = useState(STATUS.LOADING); // State to track the loading status

    // useEffect hook to fetch products when the search query or fetch value changes
    useEffect(() => {
      setProductStatus(STATUS.LOADING); // Set status to loading
      cancellablePromise(this.getAllProducts(searchQuery)) // Call API to fetch products
        .then(res => {
          setProducts(() => res); // Set the fetched products data
          setProductStatus(STATUS.SUCCESS); // Set status to success after fetching products
        })
        .catch(() => setProductStatus(STATUS.ERROR)); // Set status to error if fetching fails
    }, [searchQuery, fetch]); // Dependency array to trigger the effect when searchQuery or fetch changes

    // Returning the loading status, error status, and product data
    return {
      products_loading: productStatus === STATUS.LOADING, // Return true if loading
      products_error: productStatus === STATUS.ERROR, // Return true if error occurred
      products_data: products, // Return the fetched products data
    };
  },

  // Method to fetch financial information about products
  GetFinancialInfo(fetch) {
    const [financialInfo, setFinancialInfo] = useState(); // State for storing financial information
    const [productStatus, setProductStatus] = useState(STATUS.LOADING); // State for managing the status of fetching process
    const { cancellablePromise } = useCancellablePromise(); // Hook to handle cancellable promises

    // useEffect hook to fetch financial data whenever fetch changes
    useEffect(() => {
      setProductStatus(STATUS.LOADING); // Set status to loading
      cancellablePromise(this.getFinancialInfo()) // Fetch financial info
        .then(res => {
          setFinancialInfo(() => res); // Set the fetched financial data
          setProductStatus(STATUS.SUCCESS); // Set status to success after fetching data
        })
        .catch(() => setProductStatus(STATUS.ERROR)); // Set status to error if fetching fails
    }, [fetch]); // Dependency array to trigger effect when 'fetch' changes

    // Returning loading status, error status, and financial data
    return {
      data_loading: productStatus === STATUS.LOADING, // Return true if loading
      data_error: productStatus === STATUS.ERROR, // Return true if error occurred
      financial_data: financialInfo, // Return the fetched financial information
    };
  },

  // Method to fetch the best-selling products by sellers
  GetBestSellingSellerProducts(fetch) {
    const [bestSellingSellerProd, setBestSellingSellerProd] = useState(); // State to store best-selling products data
    const [bestSellingSellerProdStatus, setbestSellingSellerProdStatus] = useState(STATUS.LOADING); // State for status management
    const { cancellablePromise } = useCancellablePromise(); // Hook to handle cancellable promises

    // useEffect hook to fetch best-selling products when 'fetch' changes
    useEffect(() => {
      setbestSellingSellerProdStatus(STATUS.LOADING); // Set status to loading
      cancellablePromise(this.getBestSellingSellerProducts()) // Fetch best-selling products
        .then(res => {
          setBestSellingSellerProd(() => res); // Set the fetched best-selling products data
          setbestSellingSellerProdStatus(STATUS.SUCCESS); // Set status to success after fetching
        })
        .catch(() => setbestSellingSellerProdStatus(STATUS.ERROR)); // Set status to error if fetching fails
    }, [fetch]); // Dependency array to trigger effect when 'fetch' changes

    // Returning loading status, error status, and best-selling products data
    return {
      data_loading: bestSellingSellerProdStatus === STATUS.LOADING, // Return true if loading
      data_error: bestSellingSellerProdStatus === STATUS.ERROR, // Return true if error occurred
      best_selling_seller_prod_data: bestSellingSellerProd, // Return the fetched best-selling products
    };
  },

  // Method to fetch all products with various filtering options
  async getAllProducts({
    page = 1,
    itemsPerPage = 10,
    searchText = '',
    getAll = false,
    type = '',
    kyc = '',
    startDate = '',
    endDate = '',
  }) {
    let res = await Fetch.get( // Make a GET request to fetch products with query parameters
      `${this._url}/get-all-products?page=${page}&itemsPerPage=${itemsPerPage}&searchText=${searchText}&getAll=${getAll}&type=${type}&kyc=${kyc}&startDate=${startDate}&endDate=${endDate}`,
    );
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return res; // Return the parsed data
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },

  // Method to fetch ongoing products for financial information
  async getFinancialInfo() {
    let res = await Fetch.get(`${this._url}/get-ongoing-products`); // Make GET request to fetch ongoing products
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return res; // Return the parsed data
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },

  // Method to fetch best-selling products from sellers
  async getBestSellingSellerProducts() {
    let res = await Fetch.get(`${this._url}/best-selling-seller-product`); // Make GET request to fetch best-selling seller products
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return {
        bestSellingProducts: res?.data, // Return the best-selling products data
      };
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },

  // Method to update product information
  async updateProduct(id, payload) {
    let res = await Fetch.upload(`${this._url}/update-product/${id}`, 'PUT', payload); // Make PUT request to update product
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return res; // Return the parsed data
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },

  // Method to delete a product by its ID
  async deleteProduct(id) {
    let res = await Fetch.delete(`${this._url}/delete-product/${id}`); // Make DELETE request to delete product
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return res; // Return the parsed data
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },

  // Method to advertise a product
  async advertiseProduct(payload) {
    let res = await Fetch.post(`${this._url}/advertise-product`, payload); // Make POST request to advertise product
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return res; // Return the parsed data
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },

  // Method to cancel an advertisement for a product
  async cancelAdvertisement(id) {
    let res = await Fetch.delete(`${this._url}/cancel-advertisement/${id}`); // Make DELETE request to cancel advertisement
    if (res.status >= 200 && res.status < 300) { // If response is successful
      res = await res.json(); // Parse the response
      return res; // Return the parsed data
    }
    const { message } = await res.json(); // Parse the error message if the response fails
    throw new Error(message ?? 'Something Went Wrong'); // Throw an error with the message
  },
};

export default productService;

import { clearCookie, getCookie } from "./common";

// Flag to prevent multiple logouts
let trigger = false;
// Interval time for debouncing
const debounceInterval = 1000;
// Timeout variable for debouncing
let debounceTimeout;

// Function to debounce fetch requests
function debounceFetch(url, requestOptions) {
  // Clear any previous debounce timeout
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }

  return new Promise((resolve) => {
    // Set a new timeout to make the fetch request
    debounceTimeout = setTimeout(() => {
      fetch(url, requestOptions).then((res) => {
        resolve(handleResponse(res)); // Handle response after fetch
      });
    }, debounceInterval); // Wait for debounce interval before making the request
  });
}

// Function to handle the response, including handling authentication errors
function handleResponse(response) {
  // If unauthorized (401) and there is a token in the cookies, logout the user
  if (
    response.status === 401 &&
    !trigger &&
    getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)
  ) {
    trigger = true;
    // Clear cookies and reload the page
    clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
    clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
    window.location.reload();
  }
  return response; // Return the response for further processing
}

// GET request function with optional debounce
function get(url, debounce = false) {
  // Set headers, including authorization with a Bearer token
  const headers = {
    "X-path": window.location.pathname,
    "Content-Type": "application/json",
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: "GET",
    headers,
  };

  // If debounce is enabled, use the debounced fetch, otherwise make the request immediately
  if (debounce) return debounceFetch(url, requestOptions);
  else return fetch(url, requestOptions).then((res) => handleResponse(res));
}

// POST request function with optional debounce
function post(url, body, debounce = false) {
  // Set headers for the POST request
  const headers = {
    "X-path": window.location.pathname,
    "Content-Type": "application/json",
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: "POST",
    headers,
    body: JSON.stringify(body), // Convert body to JSON string
  };

  // Handle debounce behavior as with the GET request
  if (debounce) return debounceFetch(url, requestOptions);
  else return fetch(url, requestOptions).then((res) => handleResponse(res));
}

// Function for uploading files (POST or PUT)
function upload(url, method, body, debounce = false) {
  // Set headers for the upload request
  const headers = {
    "X-path": window.location.pathname,
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: method === "POST" ? "POST" : "PUT", // Set method based on input
    headers,
    body, // Body is passed directly for file upload
  };

  // Handle debounce behavior as with other requests
  if (debounce) return debounceFetch(url, requestOptions);
  else return fetch(url, requestOptions).then((res) => handleResponse(res));
}

// PUT request function with optional debounce
function put(url, body, debounce = false) {
  // Set headers for the PUT request
  const headers = {
    "X-path": window.location.pathname,
    "Content-Type": "application/json",
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: "PUT",
    headers,
    body: JSON.stringify(body), // Convert body to JSON string
  };

  // Handle debounce behavior as with other requests
  if (debounce) return debounceFetch(url, requestOptions);
  else return fetch(url, requestOptions).then((res) => handleResponse(res));
}

// DELETE request function with optional debounce
function _delete(url, body, debounce = false) {
  // Set headers for the DELETE request
  const headers = {
    "X-path": window.location.pathname,
    "Content-Type": "application/json",
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: "DELETE",
    headers,
    body: JSON.stringify(body), // Convert body to JSON string
  };

  // Handle debounce behavior as with other requests
  if (debounce) return debounceFetch(url, requestOptions);
  else return fetch(url, requestOptions).then((res) => handleResponse(res));
}

// PATCH request function with optional debounce
function patch(url, body, debounce = false) {
  // Set headers for the PATCH request
  const headers = {
    "X-path": window.location.pathname,
    "Content-Type": "application/json",
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: "PATCH",
    headers,
    body: JSON.stringify(body), // Convert body to JSON string
  };

  // Handle debounce behavior as with other requests
  if (debounce) return debounceFetch(url, requestOptions);
  else return fetch(url, requestOptions).then((res) => handleResponse(res));
}

// Exporting the Fetch object with all HTTP methods
export const Fetch = {
  get,
  post,
  put,
  delete: _delete, // Renaming _delete to delete for easier usage
  patch,
  upload,
};

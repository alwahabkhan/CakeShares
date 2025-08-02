import { clearCookie, getCookie } from './common'; // Import helper functions for cookie management

let trigger = false; // Flag to prevent multiple token clearances on repeated 401 responses

// Handles the response from the server, especially for unauthorized (401) errors
function handleResponse(response) {
  // If user is unauthorized, token exists, and it hasn't already been cleared
  if (response.status === 401 && !trigger && getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)) {
    trigger = true; // Set trigger so it doesn't run again
    clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE); // Clear token cookie
    clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE); // Clear allowed pages cookie
    window.location.reload(); // Reload the page to redirect the user (likely to login)
  }
  return response; // Return the response object for further handling
}

// Performs a GET request
function get(url) {
  const headers = {
    'Content-Type': 'application/json', // Tells server the request body is in JSON
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`, // Attach JWT token in header
  };
  const requestOptions = {
    method: 'GET',
    headers,
  };
  return fetch(url, requestOptions).then(res => handleResponse(res)); // Make fetch call and handle response
}

// Performs a POST request
function post(url, body) {
  const headers = {
    'Content-Type': 'application/json',
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: 'POST',
    headers,
    body: JSON.stringify(body), // Convert JS object to JSON string
  };

  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// Handles file uploads using either POST or PUT method
function upload(url, method, body) {
  const headers = {
    // Content-Type is not manually set to allow browser to set correct boundary for FormData
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: method === 'POST' ? 'POST' : 'PUT', // Support both POST and PUT for upload
    headers,
    body, // Send body as is (typically FormData)
  };

  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// Performs a PUT request to update existing data
function put(url, body) {
  const headers = {
    'Content-Type': 'application/json',
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  };
  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// Performs a DELETE request, typically for removing data
function _delete(url, body) {
  const headers = {
    'Content-Type': 'application/json',
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: 'DELETE',
    headers,
    body: JSON.stringify(body),
  };
  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// Performs a PATCH request for partial updates
function patch(url, body) {
  const headers = {
    'Content-Type': 'application/json',
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: 'PATCH',
    headers,
    body: JSON.stringify(body),
  };
  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// Exporting the API methods as an object for easy import and use
export const Fetch = {
  get,
  post,
  put,
  delete: _delete,
  patch,
  upload,
};

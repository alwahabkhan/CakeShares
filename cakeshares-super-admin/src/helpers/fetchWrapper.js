import { clearCookie, getCookie } from './common';

let trigger = false;

// Handles the response and logs out the user if unauthorized (401)
function handleResponse(response) {
  // If user is unauthorized and token exists, clear cookies and reload page once
  if (response.status === 401 && !trigger && getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)) {
    trigger = true;
    clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE); // Clear token cookie
    clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE); // Clear allowed pages cookie
    window.location.reload(); // Reload to force logout
  }
  return response;
}

// HTTP GET request with Authorization header
function get(url) {
  const headers = {
    'Content-Type': 'application/json',
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };
  const requestOptions = {
    method: 'GET',
    headers,
  };
  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// HTTP POST request with JSON body and Authorization header
function post(url, body) {
  const headers = {
    'Content-Type': 'application/json',
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: 'POST',
    headers,
    body: JSON.stringify(body), // Convert body to JSON string
  };

  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// File upload using POST or PUT method with Authorization header
function upload(url, method, body) {
  const headers = {
    // No content-type to let browser set it automatically for multipart/form-data
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: method === 'POST' ? 'POST' : 'PUT', // Support both POST and PUT
    headers,
    body,
  };

  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// HTTP PUT request with JSON body and Authorization header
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

// HTTP DELETE request with JSON body and Authorization header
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

// HTTP PATCH request with JSON body and Authorization header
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

// PATCH request for file uploads (e.g., form-data) with Authorization header
function customPatch(url, body) {
  const headers = {
    // No content-type to allow form-data handling
    authorization: `Bearer ${getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)}`,
  };

  const requestOptions = {
    method: 'PATCH',
    headers,
    body,
  };

  return fetch(url, requestOptions).then(res => handleResponse(res));
}

// Export all HTTP methods under a single object for easy usage
export const Fetch = {
  get,
  post,
  put,
  delete: _delete,
  patch,
  upload,
  customPatch,
};

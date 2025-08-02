/* eslint-disable prefer-promise-reject-errors */
// Disables ESLint rule that prefers using Error objects in Promise rejection

import { useRef, useEffect } from 'react';

// Utility function to wrap a promise and allow it to be canceled
export function makeCancelable(promise) {
  let isCanceled = false; // Flag to track cancellation

  // Wrap the original promise with custom behavior
  const wrappedPromise = new Promise((resolve, reject) => {
    // Only resolve or reject if not canceled
    promise.then(val => !isCanceled && resolve(val)).catch(error => !isCanceled && reject(error));
  });

  // Return the wrapped promise and a cancel method
  return {
    promise: wrappedPromise,
    cancel() {
      isCanceled = true;
    },
  };
}

// Custom hook to manage cancellable promises in React components
export function useCancellablePromise(cancelable = makeCancelable) {
  const emptyPromise = Promise.resolve(true); // Dummy promise for testing

  // Check if the provided cancelable function returns an object with cancel()
  if (cancelable(emptyPromise).cancel === undefined) {
    throw new Error('promise wrapper argument must provide a cancel() function');
  }

  const promises = useRef(); // Store list of all cancellable promises

  useEffect(() => {
    promises.current = promises.current || []; // Initialize if undefined

    // On component unmount, cancel all tracked promises
    return function cancel() {
      promises.current.forEach(p => p.cancel());
      promises.current = [];
    };
  }, []);

  // Function to create a cancellable version of a given promise
  function cancellablePromise(p) {
    const cPromise = cancelable(p); // Wrap the promise
    promises.current.push(cPromise); // Track it
    return cPromise.promise; // Return only the wrapped promise
  }

  // Return the helper function to be used in components
  return { cancellablePromise };
}

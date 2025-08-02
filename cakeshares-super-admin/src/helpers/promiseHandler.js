/* eslint-disable prefer-promise-reject-errors */
import { useRef, useEffect } from 'react';

// Utility function to make a promise cancelable
export function makeCancelable(promise) {
  let isCanceled = false; // Flag to check if the promise has been canceled

  const wrappedPromise = new Promise((resolve, reject) => {
    // Resolve or reject the original promise only if it's not canceled
    promise.then(val => !isCanceled && resolve(val)).catch(error => !isCanceled && reject(error));
  });

  return {
    // Return the wrapped promise along with a cancel method
    promise: wrappedPromise,
    cancel() {
      isCanceled = true; // Set the flag to cancel the promise
    },
  };
}

// Custom React hook to handle multiple cancelable promises in a component
export function useCancellablePromise(cancelable = makeCancelable) {
  const emptyPromise = Promise.resolve(true);

  // Check if the cancelable function returns an object with a cancel method
  if (cancelable(emptyPromise).cancel === undefined) {
    throw new Error('promise wrapper argument must provide a cancel() function');
  }

  const promises = useRef(); // Store all the cancelable promises in a ref

  useEffect(() => {
    promises.current = promises.current || [];

    // Cleanup function to cancel all stored promises when the component unmounts
    return function cancel() {
      promises.current.forEach(p => p.cancel());
      promises.current = [];
    };
  }, []);

  // Function to create a cancelable promise and store it in the ref
  function cancellablePromise(p) {
    const cPromise = cancelable(p); // Wrap the incoming promise
    promises.current.push(cPromise); // Add to the list of promises
    return cPromise.promise; // Return the wrapped promise
  }

  return { cancellablePromise }; // Return the function for usage in components
}

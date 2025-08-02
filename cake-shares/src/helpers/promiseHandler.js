/* eslint-disable prefer-promise-reject-errors */
import { useRef, useEffect } from 'react';

// Function to make a promise cancellable
export function makeCancelable(promise) {
  // Flag to track if the promise has been canceled
  let isCanceled = false;

  // Creating a wrapped promise that resolves or rejects based on the cancel status
  const wrappedPromise = new Promise((resolve, reject) => {
    promise
      .then(val => !isCanceled && resolve(val)) // Resolve only if not canceled
      .catch(error => !isCanceled && reject(error)); // Reject only if not canceled
  });

  // Return the wrapped promise along with a cancel function
  return {
    promise: wrappedPromise,
    cancel() {
      isCanceled = true; // Set the cancel flag when cancel is called
    },
  };
}

// Custom hook to manage cancellable promises
export function useCancellablePromise(cancelable = makeCancelable) {
  // A resolved promise to check the behavior of the cancellable function
  const emptyPromise = Promise.resolve(true);

  // Check if the input argument is a cancelable promise generator (i.e., has a cancel function)
  if (cancelable(emptyPromise).cancel === undefined) {
    throw new Error('promise wrapper argument must provide a cancel() function'); // Throw an error if cancel function is missing
  }

  // useRef to store an array of active promises for cleanup
  const promises = useRef();

  // useEffect hook to clean up active promises when the component unmounts
  useEffect(() => {
    promises.current = promises.current || []; // Initialize promises array if it's undefined
    return function cancel() {
      // Loop through each active promise and cancel it
      promises.current.forEach(p => p.cancel());
      promises.current = []; // Clear the array after cancellation
    };
  }, []); // Empty dependency array ensures this effect runs once (on mount and unmount)

  // Function to wrap a promise and add it to the active promises list
  function cancellablePromise(p) {
    const cPromise = cancelable(p); // Make the promise cancellable
    promises.current.push(cPromise); // Add the cancellable promise to the list
    return cPromise.promise; // Return the wrapped promise
  }

  // Return the cancellablePromise function for use in the component
  return { cancellablePromise };
}

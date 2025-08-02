import React, { useState, createContext, useEffect } from 'react';

// Create a context object for LoadingContext
const context = {};

// Export the LoadingContext to allow child components to access loading state
export const LoadingContext = createContext(context);

// LoadingContextProvider component to manage and provide loading state to child components
export const LoadingContextProvider = props => {
  // State to track whether the loading is true or false
  const [loading, setLoading] = useState(false);

  // useEffect hook to simulate loading behavior with a timer
  useEffect(() => {
    setLoading(true); // Set loading to true when the component mounts

    // Set a timer to turn off loading after 1 second
    const timer = setTimeout(() => {
      setLoading(false); // Set loading to false after 1 second
    }, 1000);

    // Cleanup function to cancel the timer if the component unmounts
    return () => clearTimeout(timer);
  }, []); // Empty dependency array ensures this runs only once when the component mounts

  return (
    <LoadingContext.Provider
      value={{
        isLoading: loading,  // Provide the current loading state to the children
      }}>
      {props.children}  {/* Render the children components */}
    </LoadingContext.Provider>
  );
};

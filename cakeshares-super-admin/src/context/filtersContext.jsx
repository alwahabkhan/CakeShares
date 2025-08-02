import React, { useState, createContext } from 'react';

// Create a context object for FiltersContext
const context = {};

// Export the FiltersContext so it can be used by other components
export const FiltersContext = createContext(context);

// FiltersContextProvider component to provide context to the child components
export const FiltersContextProvider = props => {
  // State to manage the toggle for the filter
  const [filterToggle, setFilterToggle] = useState(false);

  // Function to toggle the filter state between true/false
  const toggleFilter = () => {
    setFilterToggle(!filterToggle); // Toggle the filter state
  };

  return (
    <FiltersContext.Provider
      value={{
        filterState: filterToggle,  // Provide the current filter state
        toggleFilter,               // Provide the function to toggle the filter state
        setFilterToggle,            // Provide the function to directly set the filter state
      }}>
      {props.children}  {/* Render the children wrapped in this provider */}
    </FiltersContext.Provider>
  );
};

import { useState, useMemo } from 'react'; // Importing React hooks for managing state and memoization

import { createContextHook } from 'use-context-hook'; // Importing a custom hook for creating context

const context = {}; // Initial empty context object

export const FiltersContext = createContextHook(context); // Creating the context using the custom hook

// FiltersContextProvider component to manage and provide filter state to the application
export function FiltersContextProvider(props) {
  // useState hook to track the filter toggle state
  const [filterToggle, setFilterToggle] = useState(false);

  // Function to toggle the filter state
  const toggleFilter = () => {
    setFilterToggle(!filterToggle); // Toggle the state between true and false
  };

  // useMemo hook to optimize performance by memoizing context values
  const contextValues = useMemo(
    () => ({
      filterState: filterToggle, // Current filter state
      toggleFilter, // Function to toggle the filter state
      setFilterToggle, // Function to set the filter state directly
    }),
    [filterToggle, toggleFilter], // Only re-compute context values when filterToggle or toggleFilter change
  );

  // Providing context values to the component tree
  return <FiltersContext.Provider value={contextValues}>{props.children}</FiltersContext.Provider>;
}

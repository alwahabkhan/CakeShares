import { useState, useMemo } from 'react'; // Importing React hooks for state management and memoization
import { createContextHook } from 'use-context-hook'; // Importing custom context hook to create the context

// Creating the SearchContext to provide search-related data and functions to the component tree
export const SearchContext = createContextHook();

// SearchContextProvider component to manage search-related state and provide it through context
export const SearchContextProvider = ({ children }) => {
  // State for managing the search query, with multiple filters like page, items per page, and others
  const [searchQuery, setSearchQuery] = useState({
    page: 1, // Current page of the search results
    itemsPerPage: 12, // Number of items per page
    searchText: '', // Search text entered by the user
    type: '', // Type of search filter
    investmentType: '', // Investment type filter
    country: '', // Country filter
    kycLevel: '', // KYC level filter
    minBackers: '', // Minimum backers filter
    maxDaysLeft: '', // Maximum days left filter
    minFundsRaised: '', // Minimum funds raised filter
    maxAnnualCost: '', // Maximum annual cost filter
    minInvestment: '', // Minimum investment filter
    maxInvestment: '', // Maximum investment filter
  });

  // State to manage the list of available countries
  const [countries, setCountries] = useState([]);

  // State for storing the search results
  const [searchResults, setSearchResults] = useState([]);

  // Function to update the search query based on user input
  function handleSearchQuery(elem) {
    setSearchResults([]); // Clear previous search results
    setSearchQuery(prev => ({ ...prev, ...elem })); // Update search query state with the new values
  }

  // Function to reset the search query to its default state
  function handleClearQuery() {
    // setSearchResults([]); // Commented out as search results are not being reset here
    setSearchQuery({
      page: 1, // Reset page to 1
      itemsPerPage: 12, // Reset items per page to 12
      searchText: '', // Reset search text to empty string
      popular: '', // Reset popular filter (unused, might be for future functionality)
      type: '', // Reset type filter
      investmentType: '', // Reset investment type filter
      country: '', // Reset country filter
      kycLevel: '', // Reset KYC level filter
      minBackers: '', // Reset minimum backers filter
      maxDaysLeft: '', // Reset maximum days left filter
      minFundsRaised: '', // Reset minimum funds raised filter
      maxAnnualCost: '', // Reset maximum annual cost filter
      minInvestment: '', // Reset minimum investment filter
      maxInvestment: '', // Reset maximum investment filter
    });
  }

  // Creating the context value to be passed down through SearchContext provider
  const contextValue = {
    searchResults, // Current search results
    searchQuery, // Current search query state
    countries, // Available countries
    setSearchQuery, // Function to update the search query
    handleSearchQuery, // Function to handle the search query updates
    handleClearQuery, // Function to clear the search query
    setSearchResults, // Function to update the search results
    setCountries, // Function to update the list of countries
  };

  // Providing the context value to children components
  return <SearchContext.Provider value={contextValue}>{children}</SearchContext.Provider>;
};

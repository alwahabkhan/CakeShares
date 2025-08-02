import { useState, useEffect, createContext } from 'react'; // Importing React hooks and createContext for context management
import { useContextHook } from 'use-context-hook'; // Importing custom context hook to access AuthContext
import { AuthContext } from './authContext'; // Importing the AuthContext to retrieve user data

export const KycContext = createContext(); // Creating KycContext to manage KYC related state and logic

// KycContextProvider component to manage KYC state and provide it to the component tree
export const KycContextProvider = ({ children }) => {
  // Accessing the 'user' object from the AuthContext using useContextHook
  const { user } = useContextHook(AuthContext, v => ({
    user: v.user,
  }));

  // State variables to track KYC levels
  const [kycLevel, setKycLevel] = useState(user?.kycLevel); // Initial KYC level set from user data
  const [kyc1, setKyc1] = useState(false); // State to track if KYC level 1 is completed
  const [kyc2, setKyc2] = useState(false); // State to track if KYC level 2 is completed
  const [kyc3, setKyc3] = useState(false); // State to track if KYC level 3 is completed

  // Function to check and update KYC level states based on the kycLevel value
  function checkKycLevel() {
    if (kycLevel === 0) {
      setKyc1(true); // If KYC level is 0, set KYC1 to true
    } else if (kycLevel === 1) {
      setKyc2(true); // If KYC level is 1, set KYC2 to true
    } else if (kycLevel === 2) {
      setKyc3(true); // If KYC level is 2, set KYC3 to true
    }
  }

  // useEffect hook to update kycLevel state whenever the user data changes
  useEffect(() => {
    if (user && user.kycLevel !== undefined) {
      setKycLevel(user.kycLevel); // Update kycLevel if it's defined in the user data
    }
  }, [user]); // Dependency array ensures this runs when the 'user' data changes

  // Context value to be passed down through KycContext provider
  const contextValue = {
    kycLevel, // Current KYC level
    setKycLevel, // Function to set the KYC level
    kyc1, // State for KYC level 1
    setKyc1, // Function to update KYC level 1 state
    kyc2, // State for KYC level 2
    setKyc2, // Function to update KYC level 2 state
    kyc3, // State for KYC level 3
    setKyc3, // Function to update KYC level 3 state
    checkKycLevel, // Function to check and update KYC levels
  };

  // Providing the context value to the children components
  return <KycContext.Provider value={contextValue}>{children}</KycContext.Provider>;
};

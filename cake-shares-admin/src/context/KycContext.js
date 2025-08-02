import { useState, createContext, useEffect } from 'react';
import { useContextHook } from 'use-context-hook';
import { AuthContext } from './authContext';

// Create a new context for KYC (Know Your Customer) data
export const KycContext = createContext();

// Provider component that will manage KYC related state and provide context to its children
export const KycContextProvider = ({ children }) => {
  // Access the user data from the AuthContext
  const { user } = useContextHook(AuthContext, v => ({
    user: v.user,
  }));

  // Set the initial KYC level based on the user's seller type (Company or individual)
  const [kycLevel, setKycLevel] = useState(user?.sellerType === 'Company' ? 0 : 1);

  // Effect hook to update KYC level when the user data changes
  useEffect(() => {
    setKycLevel(user?.kycLevel ? user.kycLevel + 1 : 1);
  }, []);  // Empty dependency array means this runs only on component mount

  // Define states to track the completion of each KYC level (0-4)
  const [kyc0, setKyc0] = useState(false);
  const [kyc1, setKyc1] = useState(false);
  const [kyc2, setKyc2] = useState(false);
  const [kyc3, setKyc3] = useState(false);
  const [kyc4, setKyc4] = useState(false);

  // Function to check the current KYC level and update the respective state
  function checkKycLevel() {
    console.log(user?.sellerType === 'Company'); // Log if the seller type is a company

    // Set KYC level based on the user's seller type and the current kycLevel state
    if (user?.sellerType === 'Company') {
      setKyc0(true);
    } else if (kycLevel == 1) {
      setKyc1(true);
    } else if (kycLevel == 2) {
      setKyc2(true);
    } else if (kycLevel == 3) {
      setKyc3(true);
    } else if (kycLevel == 4 && user?.sellerType === 'Company') {
      setKyc4(true);
    }
  }

  // Define the context value to be provided to children components
  const contextValue = {
    kycLevel,
    setKycLevel,
    kyc0,
    setKyc0,
    kyc1,
    setKyc1,
    kyc2,
    setKyc2,
    kyc3,
    setKyc3,
    kyc4,
    setKyc4,
    checkKycLevel,
  };

  // Return the KycContext provider with the context value and children components
  return <KycContext.Provider value={contextValue}>{children}</KycContext.Provider>;
};

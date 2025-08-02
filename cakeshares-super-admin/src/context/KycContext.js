import { useState, createContext } from "react";

// Create a context object for KycContext
export const KycContext = createContext();

// KycContextProvider component to provide KYC-related data and functions to the child components
export const KycContextProvider = ({ children }) => {
  // State to track the current KYC level (1, 2, or 3)
  const [kycLevel, setKycLevel] = useState(1);
  
  // State to track whether each KYC level (1, 2, 3) is completed
  const [kyc1, setKyc1] = useState(false);
  const [kyc2, setKyc2] = useState(false);
  const [kyc3, setKyc3] = useState(false);

  // Function to check and update the KYC level status based on the current kycLevel
  function checkKycLevel() {
    if (kycLevel == 1) {
      setKyc1(true);  // Set KYC level 1 to true
    } else if (kycLevel == 2) {
      setKyc2(true);  // Set KYC level 2 to true
    } else if (kycLevel == 3) {
      setKyc3(true);  // Set KYC level 3 to true
    }
  }

  // Define the context value that will be provided to the components consuming the context
  const contextValue = {
    kycLevel,     // The current KYC level
    setKycLevel,  // Function to set the KYC level
    kyc1,          // The completion status of KYC level 1
    setKyc1,       // Function to set KYC level 1 status
    kyc2,          // The completion status of KYC level 2
    setKyc2,       // Function to set KYC level 2 status
    kyc3,          // The completion status of KYC level 3
    setKyc3,       // Function to set KYC level 3 status
    checkKycLevel, // Function to check and update the KYC level status
  };

  // Provide the context to the children components
  return (
    <KycContext.Provider value={contextValue}>{children}</KycContext.Provider>
  );
};

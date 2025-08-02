import { getCookie } from '@/helpers/common'; // Importing utility function to retrieve cookies
import { useState, createContext, useEffect } from 'react'; // Importing React hooks for state and context management

// Creating a UserContext to provide various user-related data and functions
export const UserContext = createContext();

// UserContextProvider component that manages user-related state and provides it to the component tree
export const UserContextProvider = ({ children }) => {
  // Defining state variables to manage various user modals and registration data
  const [buyerRegistrationData, setBuyerRegistrationData] = useState({}); // State to store buyer registration data
  const [loginmodal, setLoginModal] = useState(false); // State to control login modal visibility
  const [registermodal, setRegisterModal] = useState(false); // State to control registration modal visibility
  const [buyermodal, setBuyerModal] = useState(false); // State to control buyer modal visibility
  const [passwordModal, setPasswordModal] = useState(false); // State to control password modal visibility
  const [completeRegistrationModal, setCompleteRegistrationModal] = useState(false); // State for complete registration modal
  const [privacyPolicy, setPrivacyPolicy] = useState(false); // State for privacy policy modal visibility
  const [privacySetting, setPrivacySetting] = useState(false); // State for privacy settings modal visibility
  const [termsCondition, setTermsCondition] = useState(false); // State for terms and conditions modal visibility
  const [refundPolicy, setRefundPolicy] = useState(false); // State for refund policy modal visibility

  // Context value to provide user-related data and functions to other components
  const contextValue = {
    registermodal, // Registration modal state
    setRegisterModal, // Function to update register modal state
    buyermodal, // Buyer modal state
    setBuyerModal, // Function to update buyer modal state
    passwordModal, // Password modal state
    setPasswordModal, // Function to update password modal state
    completeRegistrationModal, // Complete registration modal state
    setCompleteRegistrationModal, // Function to update complete registration modal state
    buyerRegistration, // Function to update buyer registration data
    buyerRegistrationData, // Buyer registration data state
    setBuyerRegistrationData, // Function to update buyer registration data state
    loginmodal, // Login modal state
    setLoginModal, // Function to update login modal state
    privacyPolicy, // Privacy policy modal state
    setPrivacyPolicy, // Function to update privacy policy modal state
    privacySetting, // Privacy setting modal state
    setPrivacySetting, // Function to update privacy setting modal state
    termsCondition, // Terms and conditions modal state
    setTermsCondition, // Function to update terms and conditions modal state
    refundPolicy, // Refund policy modal state
    setRefundPolicy, // Function to update refund policy modal state
  };

  // Function to update buyer registration data
  function buyerRegistration(elem) {
    setBuyerRegistrationData(prev => ({ ...prev, ...elem })); // Merge the new data with the previous state
  }

  // Providing the context value to the children components
  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};

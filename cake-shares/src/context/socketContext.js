import React, { createContext, useEffect, useState } from 'react'; // Importing necessary React hooks and utilities
import { getCookie } from '@/helpers/common'; // Importing utility function to retrieve cookies
import { useContextHook } from 'use-context-hook'; // Importing custom context hook for accessing the AuthContext
import { connectionWithSocketServer, socketServer } from '../helpers/socketConnection/socketConnection'; // Importing socket connection helpers
import { AuthContext } from './authContext'; // Importing AuthContext to access authentication state

// Default context value for SocketContext
const context = {
  socket: null, // Initially, no socket connection
};

// Creating a SocketContext to provide socket data and functionality
export const SocketContext = createContext(context);

// SocketContextProvider component that manages socket connection and provides it to the component tree
export function SocketContextProvider(props) {
  // Accessing authentication state and functions from AuthContext
  const { isLoggedIn, setSocketData } = useContextHook(AuthContext, v => ({
    isLoggedIn: v.isLoggedIn, // Whether the user is logged in
    setSocketData: v.setSocketData, // Function to update socket data
  }));

  // Retrieving access token from cookies
  const access_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);

  // State to manage the list of online users
  const [onlineUsers, setOnlineUsers] = useState([]);

  // Function to handle user updates and update socket data
  const handleUserUpdate = data => {
    setSocketData(data); // Set updated socket data in AuthContext
  };

  // useEffect hook to establish socket connection when access token is available or user is logged in
  useEffect(() => {
    if (access_token || isLoggedIn) {
      // Delay socket connection to avoid immediate connection attempts
      setTimeout(() => {
        connectionWithSocketServer(access_token, handleUserUpdate); // Establish connection with the socket server
      }, 1000);
    }

    // Cleanup function to disconnect the socket when the component is unmounted or dependencies change
    return () => {
      socketServer()?.off('connect'); // Remove connect event listener
      socketServer()?.off('disconnect'); // Remove disconnect event listener
      socketServer()?.off(); // Remove all other event listeners
    };
  }, [access_token, isLoggedIn]); // Dependency array to trigger effect when access_token or isLoggedIn changes

  // Providing socket context and online users data to the children components
  return (
    <SocketContext.Provider value={{ socket: socketServer(), setOnlineUsers, onlineUsers }}>
      {props.children}
    </SocketContext.Provider>
  );
}

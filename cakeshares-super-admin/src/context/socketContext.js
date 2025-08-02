import React, { createContext, useEffect } from 'react';  // Importing necessary modules from React and other files
import { getCookie } from '@/helpers/common';  // Import helper function to get cookies
import { useContextHook } from 'use-context-hook';  // Import custom hook for context usage
import { connectionWithSocketServer, socketServer } from '../helpers/socketConnection';  // Import functions for socket connection management
import { AuthContext } from './authContext';  // Import AuthContext to check login status

// Initial context object with socket set to null
const context = {
  socket: null,
};

// Create SocketContext to provide socket data to components
export const SocketContext = createContext(context);

// SocketContextProvider component to manage socket connection and provide it to child components
export function SocketContextProvider(props) {
  // Extract isLoggedIn state from AuthContext using useContextHook
  const { isLoggedIn } = useContextHook(AuthContext, v => ({
    isLoggedIn: v.isLoggedIn,
  }));

  // Retrieve access_token from cookies
  const access_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);

  // useEffect hook to manage socket connection when access_token or isLoggedIn changes
  useEffect(() => {
    // If access_token or isLoggedIn exists, initiate socket connection after 1 second
    if (access_token || isLoggedIn) {
      setTimeout(() => {
        connectionWithSocketServer(access_token);  // Establish connection with socket server using access_token
      }, 1000);
    }

    // Cleanup function to remove socket event listeners when component unmounts
    return () => {
      socketServer()?.off('connect');  // Remove 'connect' event listener
      socketServer()?.off('disconnect');  // Remove 'disconnect' event listener
      socketServer()?.off();  // Remove all event listeners
    };
  }, [access_token, isLoggedIn]);  // Dependency array to trigger useEffect when either access_token or isLoggedIn changes

  // Provide socket value to children components via SocketContext.Provider
  return <SocketContext.Provider value={{ socket: socketServer() }}>{props.children}</SocketContext.Provider>;
}

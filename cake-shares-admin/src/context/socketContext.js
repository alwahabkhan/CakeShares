import React, { createContext, useEffect } from 'react';
import { getCookie } from '@/helpers/common';
import { useContextHook } from 'use-context-hook';
import { connectionWithSocketServer, socketServer } from '../helpers/socketConnection';
import { AuthContext } from './authContext';

// Create a context with an initial socket value set to null
const context = {
  socket: null,
};

// Create the SocketContext to provide socket information to other components
export const SocketContext = createContext(context);

export function SocketContextProvider(props) {
  // Extract isLoggedIn and setSocketData from AuthContext using useContextHook
  const { isLoggedIn, setSocketData } = useContextHook(AuthContext, v => ({
    isLoggedIn: v.isLoggedIn,
    setSocketData: v.setSocketData,
  }));

  // Retrieve the access token from the cookies
  const access_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);

  // Handler function to update the socket data when user information is updated
  const handleUserUpdate = data => {
    setSocketData(data);
  };

  // useEffect hook to establish socket connection when user is logged in or an access token is available
  useEffect(() => {
    if (access_token || isLoggedIn) {
      setTimeout(() => {
        // Attempt to connect with the socket server with the provided access token
        connectionWithSocketServer(access_token, handleUserUpdate);
      }, 1000);
    }

    // Cleanup function to remove event listeners when the component is unmounted
    return () => {
      socketServer()?.off('connect');
      socketServer()?.off('disconnect');
      socketServer()?.off();
    };
  }, [access_token, isLoggedIn]); // Re-run effect when access_token or isLoggedIn changes

  // Provide the socket information to child components via context
  return <SocketContext.Provider value={{ socket: socketServer() }}>{props.children}</SocketContext.Provider>;
}

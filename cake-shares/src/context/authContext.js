/* eslint-disable no-unreachable */
import React, { useState, useEffect, startTransition } from 'react';
import { createContextHook } from 'use-context-hook';
import { clearCookie, getCookie, setCookie } from '@/helpers/common';
import { useCancellablePromise } from '@/helpers/promiseHandler';
import { useRouter } from 'next/router';
import Toast from '@/components/molecules/Toast';
import userService from '@/services/userService';
import VerficationModal from '@/components/atoms/VerficationModal';
import CenterModal from '@/components/atoms/Modal/CenterModal';

// Create the context object to hold authentication data
const context = {};

// Create a context hook for authentication state
export const AuthContext = createContextHook(context);

// The provider component that manages authentication state
export const AuthContextProvider = props => {
  // State variables for tracking authentication status and user info
  const [isLoggedIn, setIsLoggedIn] = useState(!!getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE));
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({});
  const [loading_user, setLoadingUser] = useState(false);
  const [fetch_user, setFetchUser] = useState(false);
  const [socketData, setSocketData] = useState(null);
  const { cancellablePromise } = useCancellablePromise();
  const [permission, setPermission] = useState(false);
  const [reFetch, setRefetch] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [allowedPages, setAllowedPages] = useState(
    JSON.parse(getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE)) || [],
  );

  // Define public and private pages for access control
  const publicPages = ['/'];
  const privatePages = ['/profile', '/wallet'];

  // Function to handle logout action
  const onLogout = async () => {
    if (!isLoggedIn) return;
    try {
      await userService.logout();
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
      clearCookie('is_email_verified');
      clearCookie('email');
      router.push('/');
      Toast({ type: 'success', message: 'Logout Successfully' });
      setLoadingUser(false);
      setIsLoggedIn(false);
      setUser({});
    } catch (error) {
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
      clearCookie('is_email_verified');
      clearCookie('email');
      console.error('Error during logout:', error);
    }
  };

  // Function to get current user's permissions and details
  const getPermissions = () => {
    if (!isLoggedIn) return; // If not logged in, do nothing
    setLoadingUser(true);
    cancellablePromise(userService.getCurrentAdmin()) // Call API to get user info
      .then(res => {
        setLoadingUser(false);
        setUser(res?.user);
      })
      .catch(err => {
        setLoadingUser(false);
        Toast({
          type: 'error',
          message: err.message,
        });
      });
  };

  // Effect to manage permission checking on login state changes
  useEffect(() => {
    if (isLoggedIn || permission) {
      getPermissions();
      setPermission(false); // Reset permission after fetching
    } else if (!isLoggedIn) {
      if (privatePages.includes(router.pathname)) { // Redirect if trying to access private page without login
        router.push('/');
      }
    }
  }, [isLoggedIn, permission]);

  // Effect to re-fetch permissions when socket data changes (e.g., approval)
  useEffect(() => {
    if (socketData?.approved) {
      setTimeout(() => {
        getPermissions();
      }, 1000); // Delay to ensure proper permission fetching
    }
  }, [socketData]);

  // Function to handle login with username/password
  const onLogin = async ({ username, password, type }, handleModal) => {
    setLoadingUser(true);
    setLoading(true);
    try {
      const res = await userService.login({ username, password, type });

      if (!res?.token) {
        throw new Error(res?.message); // Error if no token is returned
      }
      if (res?.type !== 'Buyer') {
        const url = `${process.env.NEXT_PUBLIC_ADMIN_DOMAIN}?token=${res?.token}`;
        window.open(url, '_blank'); // Open admin portal in new tab
      }
      if (res.type === 'Buyer') {
        setCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE, res.token);
        setIsLoggedIn(true); // Set login state to true
      }
      Toast({ type: 'success', message: 'Logged In Successfully!' });
      handleModal(false);
    } catch ({ message }) {
      setIsLoggedIn(false);
      Toast({ type: 'error', message });
    } finally {
      setLoadingUser(false);
      setLoading(false);
    }
  };

  // Function to handle Google login
  const onGoogleLogin = async ({ access_token, type, sellerType, action }, handleModal) => {
    setLoadingUser(true);
    setLoading(true);
    try {
      const res = await userService.googleLogin({
        access_token,
        type,
        sellerType,
        action,
      });

      if (!res?.token) {
        throw new Error(res?.message); // Error if no token is returned
      }
      if (res?.type !== 'Buyer') {
        const url = `${process.env.NEXT_PUBLIC_ADMIN_DOMAIN}?token=${res?.token}`;
        window.open(url, '_blank'); // Open admin portal in new tab
      }
      if (res.type === 'Buyer') {
        setCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE, res.token);
        setIsLoggedIn(true); // Set login state to true
      }
      Toast({ type: 'success', message: res?.message });
      handleModal(false);
    } catch ({ message }) {
      setIsLoggedIn(false);
      Toast({ type: 'error', message });
    } finally {
      setLoadingUser(false);
      setLoading(false);
    }
  };

  // Effect to listen for cookie changes and update state accordingly
  useEffect(() => {
    function listenCookieChange(callback, interval) {
      let old_bap_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
      let old_allowed = getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
      startTransition(() => {
        setInterval(() => {
          const new_bap_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
          const new_allowed = getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
          if (new_bap_token !== old_bap_token) {
            try {
              callback(new_bap_token, process.env.NEXT_PUBLIC_TOKEN_COOKIE);
            } finally {
              old_bap_token = new_bap_token;
            }
          }
          if (new_allowed !== old_allowed) {
            try {
              callback(new_allowed, process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
            } finally {
              old_allowed = new_allowed;
            }
          }
        }, interval); // Periodically check for cookie changes
      });
    }
    listenCookieChange((value, cookie) => {
      if (cookie === process.env.NEXT_PUBLIC_TOKEN_COOKIE) {
        if (!value) {
          onLogout(); // Logout if token is cleared
        }
      }
      if (cookie === process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE) {
        if (JSON.stringify(allowedPages) !== value && isLoggedIn) {
          // getPermissions(); // Optionally refresh permissions
        }
      }
    }, 1000); // Listen for changes every 1 second
  }, []);

  // Function to check if user has a specific permission
  const hasPermission = perm => user?.permissions?.includes(perm);

  return (
    <AuthContext.Provider
      value={{
        setIsLoggedIn,
        onLogout,
        onLogin,
        refetch: () => setRefetch(_ => !_),
        fetchUser: () => setFetchUser(() => !fetch_user),
        setShowTokenModal,
        setLoading,
        hasPermission,
        setSocketData,
        onGoogleLogin,
        socketData,
        allowedPages,
        showTokenModal,
        loading,
        isLoggedIn,
        fetch: reFetch,
        user,
        setUser,
        setPermission,
        loading_user,
      }}>
      {props.children} {/* Render children components */}
    </AuthContext.Provider>
  );
};

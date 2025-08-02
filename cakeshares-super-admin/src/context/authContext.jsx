/* eslint-disable no-unreachable */
import React, { useState, useEffect, startTransition } from 'react';
import { createContextHook } from 'use-context-hook';
import { clearCookie, getCookie, setCookie } from '@/helpers/common';
import authService from '@/services/authService';
import { useCancellablePromise } from '@/helpers/promiseHandler';
import Toast from '@/components/molecules/Toast';
import { useRouter } from 'next/router';

// Create an empty context
const context = {};

// Export the AuthContext using createContextHook
export const AuthContext = createContextHook(context);

export const AuthContextProvider = props => {
  // State variables for handling user login, loading, and permissions
  const [isLoggedIn, setIsLoggedIn] = useState(!!getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE));
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({});
  const [loading_user, setLoadingUser] = useState(false);
  const [fetch_user, setFetchUser] = useState(false);
  const { cancellablePromise } = useCancellablePromise();
  const [reFetch, setRefetch] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({ COM_CHAT: false, STAKE_CHAT: false });
  const [allowedPages, setAllowedPages] = useState(
    JSON.parse(getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE)) || [],
  );

  // Define public and private pages that are accessible
  const publicPages = ['/'];
  const privatePages = [
    '/',
    '/dashboard',
    '/manage-user',
    '/manage-products',
    '/community-chat',
    '/investor-chat',
    '/manage-categories',
    '/manage-payouts',
    '/permissions',
    '/roles',
    '/admins',
    '/settings',
  ];

  // Function to handle user logout
  const onLogout = async () => {
    try {
      // Logout logic: clear cookies, reset state, and show a success message
      await authService.logout();
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
      clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
      clearCookie('is_email_verified');
      clearCookie('email');
      router.push('/');
      setLoadingUser(false);
      setIsLoggedIn(false);
      Toast({ type: 'success', message: 'Logout Successfully' });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // Function to fetch the permissions of the logged-in user
  const getPermissions = () => {
    setLoadingUser(true);
    cancellablePromise(authService.getCurrentAdmin())
      .then(res => {
        // Filter the allowed pages from the permissions and update state
        setAllowedPages(res.permissions.filter(p => p.includes('.nav')).map(p => `/${p.split('.')[0]}`));
        setCookie(
          process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE,
          JSON.stringify(res.permissions.filter(p => p.includes('.nav')).map(p => `/${p.split('.')[0]}`)),
        );
        setLoadingUser(false);
        setUser(res);
        if (publicPages.includes(router.pathname)) {
          router.push('/dashboard');
        }
      })
      .catch(err => {
        // In case of error, set default permission and show error message
        setAllowedPages(['no-permissions']);
        setCookie(process.env.REACT_APP_ALLOWED_PAGES_COOKIE, JSON.stringify(['no-permissions']));
        setLoadingUser(false);
        Toast({
          type: 'error',
          message: err.message,
        });
      });
  };

  // useEffect to fetch permissions when user logs in
  useEffect(() => {
    if (isLoggedIn) {
      getPermissions();
    } else if (!isLoggedIn) {
      if (privatePages.includes(router.pathname)) {
        router.push('/');
      }
    }
  }, [isLoggedIn, fetch_user]);

  // Function to handle user login
  const onLogin = async ({ email, password, rememberMe }) => {
    setLoadingUser(true);
    setLoading(true);
    try {
      const res = await authService.login({
        email,
        password,
      });

      // If login is successful, set cookies and update state
      if (!res?.token) {
        throw new Error(res?.message);
      }

      setIsLoggedIn(true);
      setCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE, res.token);
      setLoadingUser(false);
      setLoading(false);
      Toast({ type: 'success', message: 'Logged In Successfully!' });
    } catch ({ message }) {
      // Handle login failure
      setIsLoggedIn(false);
      setLoadingUser(false);
      setLoading(false);
      Toast({ type: 'error', message });
    }
  };

  // useEffect for cookie change listener, to handle any cookie tampering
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
        }, interval);
      });
    }
    listenCookieChange((value, cookie) => {
      if (cookie === process.env.NEXT_PUBLIC_TOKEN_COOKIE) {
        if (!value) {
          // onLogout();
        }
      }
      if (cookie === process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE) {
        if (JSON.stringify(allowedPages) !== value && isLoggedIn) {
          // getPermissions();
        }
      }
    }, 1000);
  }, []);

  // Helper function to check if the user has a specific permission
  const hasPermission = perm => user?.permissions?.includes(perm);

  // Return the context provider with state and methods for child components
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
        setUnreadCounts,
        allowedPages,
        showTokenModal,
        loading,
        isLoggedIn,
        fetch: reFetch,
        user,
        unreadCounts,
        setUser,
        loading_user,
      }}>
      {props.children}
    </AuthContext.Provider>
  );
};

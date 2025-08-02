/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unreachable */
import React, { useState, useEffect, startTransition } from 'react';
import { createContextHook } from 'use-context-hook';
import { clearCookie, getCookie, setCookie } from '@/helpers/common';
import userService from '@/services/userService';
import { useCancellablePromise } from '@/helpers/promiseHandler';
import { useRouter } from 'next/router';
import Toast from '@/components/molecules/Toast';

// Initialize context object for authentication
const context = {};

// Create and export AuthContext using use-context-hook
export const AuthContext = createContextHook(context);

// AuthContextProvider component to manage authentication state and logic
export const AuthContextProvider = props => {
  // State hooks for user authentication and user data
  const [isLoggedIn, setIsLoggedIn] = useState(!!getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE)); // Check if user is logged in by verifying the token cookie
  const [userCookkies, setUserCookies] = useState(null); // Stores user cookies data
  const router = useRouter();
  const [loading, setLoading] = useState(false); // For loading state during login/logout
  const [user, setUser] = useState({}); // Stores user data
  const [loading_user, setLoadingUser] = useState(false); // Loading state for user data fetch
  const [fetch_user, setFetchUser] = useState(false); // Trigger fetching of user data
  const { cancellablePromise } = useCancellablePromise(); // Custom hook to cancel promises
  const [socketData, setSocketData] = useState(null); // Stores socket data
  const [reFetch, setRefetch] = useState(false); // For refetching user data when needed
  const [showTokenModal, setShowTokenModal] = useState(false); // State for showing token modal
  const [unreadCounts, setUnreadCounts] = useState({ PRIV_CHAT: false, COM_CHAT: false, STAKE_CHAT: false }); // Stores unread counts for different chats
  const [allowedPages, setAllowedPages] = useState(
    JSON.parse(getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE)) || [] // Retrieves allowed pages from cookies
  );

  // Public pages that don't require login
  const publicPages = ['/sign-in'];

  // Private pages that require login
  const privatePages = [
    '/buyer',
    '/dashboard',
    '/portfolio',
    '/investor-chat',
    '/private-chat',
    '/community-chat',
    '/wallet',
    '/profile',
    '/permissions',
    '/roles',
    '/users',
  ];

  // Logout function to handle user logout
  const onLogout = async () => {
    try {
      // Call user service to log out
      await userService.logout();
      setUserCookies(null); // Clear user cookies
      setIsLoggedIn(false); // Set logged-in state to false
      setUser({}); // Clear user data
      router.push('/sign-in'); // Redirect to sign-in page
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE); // Clear authentication cookie
      clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE); // Clear allowed pages cookie
      clearCookie(process.env.NEXT_PUBLIC_USER_TYPE_COOKIE); // Clear user type cookie
      Toast({ type: 'success', message: 'Logged Out Successfully!' }); // Show success message
    } catch (error) {
      console.error('Error during logout:', error); // Log any errors during logout
    }
  };

  // Function to get user permissions
  const getPermissions = () => {
    setLoadingUser(true); // Set loading state to true while fetching permissions
    cancellablePromise(userService.getCurrentAdmin()) // Fetch user permissions
      .then(res => {
        // Filter and set allowed pages from permissions
        setAllowedPages(res.permissions.filter(p => p.includes('.nav')).map(p => `${p.split('.')[0]}`));
        setCookie(
          process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE,
          JSON.stringify(res.permissions.filter(p => p.includes('.nav')).map(p => `${p.split('.')[0]}`)),
        );
        setCookie(
          process.env.NEXT_PUBLIC_USER_TYPE_COOKIE,
          JSON.stringify({
            type: res?.user?.type,
            isIndividualSeller: res?.user?.isIndividualSeller,
          }),
          setUserCookies({
            type: res?.user?.type,
            isIndividualSeller: res?.user?.isIndividualSeller,
          }),
        );
        const firstPage = res.permissions.filter(p => p.includes('.nav')).map(p => `${p.split('.')[0]}`)[0];

        setLoadingUser(false); // Set loading state to false after fetching
        setUser(res?.user); // Set user data
        if (publicPages.includes(router.pathname)) {
          router.push(firstPage); // Redirect to the first allowed page if on a public page
        }
      })
      .catch(err => {
        // Handle error if permissions cannot be fetched
        setIsLoggedIn(false);
        setUserCookies(null);
        setLoadingUser(false);
        Toast({
          type: 'error',
          message: err.message,
        });
      });
  };

  // useEffect to check login state and permissions on page load
  useEffect(() => {
    if (isLoggedIn) {
      getPermissions(); // If logged in, fetch user permissions
    } else if (!isLoggedIn) {
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE); // Clear cookies if not logged in
      clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
      clearCookie(process.env.NEXT_PUBLIC_USER_TYPE_COOKIE);
      if (privatePages.includes(router.pathname)) {
        router.push('/sign-in'); // Redirect to sign-in if trying to access private pages
      }
    }

    window.addEventListener('FETCH_ADMIN_ROLE', () => {
      getPermissions(); // Re-fetch permissions if the event is triggered
    });
    return () => {
      window.removeEventListener('FETCH_ADMIN_ROLE', () => {
        getPermissions(); // Clean up event listener on unmount
      });
    };
  }, [isLoggedIn, fetch_user, reFetch]);

  // useEffect to handle socket data and re-fetch permissions when approved
  useEffect(() => {
    if (socketData?.approved && isLoggedIn) {
      setTimeout(() => {
        getPermissions(); // Re-fetch permissions after socket data approval
      }, 1000);
    }
  }, [socketData]);

  // Login function for authenticating user
  const onLogin = async ({ username, password }) => {
    setLoadingUser(true);
    setLoading(true);

    try {
      const res = await userService.login({
        username,
        password,
        type: 'Seller',
      });
      if (!res?.token) {
        throw new Error(res?.message); // Throw error if no token is received
      }

      setIsLoggedIn(true); // Set logged-in state to true
      setCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE, res.token); // Set authentication cookie
      setLoadingUser(false); // Set loading state to false after login
      setLoading(false);
      Toast({ type: 'success', message: 'Logged In Successfully!' }); // Show success message
    } catch ({ message }) {
      setIsLoggedIn(false); // Set logged-in state to false in case of error
      setUserCookies(null);
      setLoadingUser(false);
      setLoading(false);
      Toast({ type: 'error', message }); // Show error message
    }
  };

  /**
   * @description - If someone tries to temper with the cookies we take the appropriate action
   */
  useEffect(() => {
    // Function to listen for cookie changes and act accordingly
    function listenCookieChange(callback, interval) {
      let old_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
      let old_allowed = getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
      startTransition(() => {
        setInterval(() => {
          const new_bap_token = getCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
          const new_allowed = getCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
          if (new_bap_token !== old_token) {
            try {
              callback(new_bap_token, process.env.NEXT_PUBLIC_TOKEN_COOKIE); // Handle token change
            } finally {
              old_token = new_bap_token;
            }
          }
          if (new_allowed !== old_allowed) {
            try {
              callback(new_allowed, process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE); // Handle allowed pages cookie change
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
          onLogout(); // Logout if token is not present
        }
      }
      if (cookie === process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE) {
        if (JSON.stringify(allowedPages) !== value && isLoggedIn) {
          // getPermissions(); // Uncomment to re-fetch permissions if allowed pages change
        }
      }
    }, 1000);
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
        setUnreadCounts,
        socketData,
        allowedPages,
        showTokenModal,
        loading,
        isLoggedIn,
        fetch: reFetch,
        user,
        setUser,
        getPermissions,
        userCookkies,
        unreadCounts,
      }}>
      {props.children}
    </AuthContext.Provider>
  );
};

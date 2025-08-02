import { useState, useEffect } from 'react';
import { useCancellablePromise } from '../helpers/promiseHandler'; // Custom hook for cancellable promises
import { Fetch } from '../helpers/fetchWrapper'; // Wrapper around fetch API for simplified calls

const STATUS = {
  LOADING: 'loading', // Loading status
  SUCCESS: 'success', // Success status
  ERROR: 'error', // Error status
};

const notificationService = {
  _url: `${process.env.NEXT_PUBLIC_NOTIFICATION_URL}`, // Base URL for notification API

  // Function to get all notifications
  GetAllNotifications(searchQuery, fetch) {
    const [notifications, setNotifications] = useState([]); // State for notifications
    const { cancellablePromise } = useCancellablePromise(); // Use cancellable promise
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // Track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading
      cancellablePromise(this.getAllNotifications(searchQuery)) // Fetch notifications
        .then(res => {
          setNotifications(() => res.data.items); // Store notifications data
          setNotificationStatus(STATUS.SUCCESS); // Set status to success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error if the fetch fails
    }, [searchQuery, fetch]); // Re-run when searchQuery or fetch changes
    return {
      notification_loading: notificationStatus === STATUS.LOADING, // Check if loading
      notification_error: notificationStatus === STATUS.ERROR, // Check if error occurred
      notification_data: notifications, // Return notifications data
    };
  },

  // Function to get all conversations
  GetAllConversations(searchQuery, fetch) {
    const [conversations, setConversations] = useState({
      conversations: [], // Array to hold conversations
      totalItems: 0, // Total number of conversations
    });
    const { cancellablePromise } = useCancellablePromise(); // Use cancellable promise
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // Track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading
      cancellablePromise(this.getAllConversations(searchQuery)) // Fetch conversations
        .then(res => {
          setConversations({
            conversations: res.items, // Store conversation items
            totalItems: res.totalItems, // Store total item count
          });
          setNotificationStatus(STATUS.SUCCESS); // Set status to success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error if fetch fails
    }, [searchQuery?.page, searchQuery?.itemsPerPage, searchQuery?.type, searchQuery?.searchText, fetch]); // Re-run when dependencies change
    return {
      conversations_loading: notificationStatus === STATUS.LOADING, // Check if loading
      conversations_error: notificationStatus === STATUS.ERROR, // Check if error occurred
      conversations_data: conversations, // Return conversation data
    };
  },

  // Function to get all community conversation messages
  GetAllCommunityConversationMessages(searchQuery, fetch) {
    const [messages, setMessages] = useState({
      messages: [], // Array to hold messages
      totalItems: 0, // Total number of messages
    });
    const { cancellablePromise } = useCancellablePromise(); // Use cancellable promise
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // Track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading
      cancellablePromise(this.getAllCommunityConversationMessages(searchQuery)) // Fetch community conversation messages
        .then(res => {
          setMessages({
            messages: res.items, // Store message items
            totalItems: res.totalItems, // Store total item count
          });
          setNotificationStatus(STATUS.SUCCESS); // Set status to success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error if fetch fails
    }, [searchQuery?.page, searchQuery?.itemsPerPage, searchQuery?.conversationId, searchQuery?.type, fetch]); // Re-run when dependencies change
    return {
      messages_loading: notificationStatus === STATUS.LOADING, // Check if loading
      messages_error: notificationStatus === STATUS.ERROR, // Check if error occurred
      messages_data: messages, // Return message data
    };
  },

  // Async function to fetch all notifications with pagination
  async getAllNotifications({ page = 1, itemsPerPage = 10, recipientId = '' }) {
    let res = await Fetch.get(
      `${this._url}/notification?page=${page}&itemsPerPage=${itemsPerPage}&recipientId=${recipientId}`, // Fetch notifications
    );
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if the request fails
  },

  // Async function to fetch message reactions by messageId
  async getMessageReactions(messageId) {
    let res = await Fetch.get(`${this._url}/get-reaction-detail?messageId=${messageId}`); // Fetch message reactions
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if the request fails
  },

  // Async function to mark all notifications as read
  async readAllNotifications() {
    let res = await Fetch.get(`${this._url}//read-all-notification`); // Fetch request to mark all notifications as read
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if the request fails
  },

  // Async function to fetch all conversations with pagination and filters
  async getAllConversations({ page = 1, itemsPerPage = 10, type = '', searchText = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-conversations?page=${page}&itemsPerPage=${itemsPerPage}&type=${type}&searchText=${searchText}`, // Fetch conversations
    );
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if the request fails
  },

  // Async function to get unread counts with pagination
  async getUnreadCounts({ page = 1, itemsPerPage = 10, type = '', searchText = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-unread-count?page=${page}&itemsPerPage=${itemsPerPage}&type=${type}&searchText=${searchText}`, // Fetch unread counts
    );
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if the request fails
  },

  // Async function to fetch all community conversation messages with pagination
  async getAllCommunityConversationMessages({ page = 1, itemsPerPage = 10, conversationId = '', type = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-com-conversation-messages?page=${page}&itemsPerPage=${itemsPerPage}&conversationId=${conversationId}&type=${type}`, // Fetch community conversation messages
    );
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if the request fails
  },

  // Async function to report a message
  async reportMessage(payload) {
    let res = await Fetch.post(`${this._url}/report-message`, payload); // Send POST request to report message
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res; // Return parsed response
    }
    const { message } = await res.json(); // Extract error message
    throw new Error(message ?? 'Something went wrong'); // Throw error if the request fails
  },

  GetAllReports(searchQuery, fetch) {
    // State to store the fetched reports and their total count
    const [reports, setReports] = useState({
      reports: [],
      totalItems: 0,
    });
    // Using the cancellablePromise hook to handle cancellable promises
    const { cancellablePromise } = useCancellablePromise();
    // State to manage the loading status of reports
    const [reportStatus, setReportStatus] = useState(STATUS.LOADING);
    
    useEffect(() => {
      // Set the loading state before fetching reports
      setReportStatus(STATUS.LOADING);
      // Call the API method to fetch reports and handle response or error
      cancellablePromise(this.getAllReports(searchQuery))
        .then(res => {
          // Set the reports state with the fetched data
          setReports(() => res);
          // Set the status to success after successful data fetch
          setReportStatus(STATUS.SUCCESS);
        })
        .catch(() => setReportStatus(STATUS.ERROR)); // Set status to error if the request fails
    }, [searchQuery?.itemsPerPage ? JSON.stringify(searchQuery) : searchQuery, fetch]); // Re-run the effect if searchQuery or fetch changes

    // Return the necessary data for loading, error state, and reports
    return {
      reports_loading: reportStatus === STATUS.LOADING,
      reports_error: reportStatus === STATUS.ERROR,
      reports_data: reports,
    };
  },

  // API call to fetch all reports with pagination and search options
  async getAllReports({ page = 1, itemsPerPage = 10, getAll = false, searchText = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-report-messages?page=${page}&itemsPerPage=${itemsPerPage}&getAll=${getAll}&searchText=${searchText}`,
    );
    // Check if the response is successful
    if (res.status >= 200 && res.status < 300) {
      // Return the JSON data from the response
      res = await res.json();
      return res;
    }
    // Throw an error if the response status is not in the successful range
    const { message } = await res.json();
    throw new Error(message ?? 'Something Went Wrong');
  },

  GetAllMessages(searchQuery, fetch) {
    // State to store messages and their total count
    const [messages, setMessages] = useState({
      messages: [],
      totalItems: 0,
    });
    // Using the cancellablePromise hook to handle cancellable promises
    const { cancellablePromise } = useCancellablePromise();
    // State to manage the loading status of messages
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING);
    
    useEffect(() => {
      // Set the loading state before fetching messages
      setNotificationStatus(STATUS.LOADING);
      // Call the API method to fetch messages and handle response or error
      cancellablePromise(this.getAllMessages(searchQuery))
        .then(res => {
          // Set the messages state with the fetched data
          setMessages({
            messages: res.items,
            totalItems: res.totalItems,
          });
          // Set the status to success after successful data fetch
          setNotificationStatus(STATUS.SUCCESS);
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error if the request fails
    }, [searchQuery?.page, searchQuery?.itemsPerPage, searchQuery?.conversationId, searchQuery?.type, fetch]); // Re-run the effect if searchQuery or fetch changes

    // Return the necessary data for loading, error state, and messages
    return {
      messages_loading: notificationStatus === STATUS.LOADING,
      messages_error: notificationStatus === STATUS.ERROR,
      messages_data: messages,
    };
  },

  // API call to fetch all messages for a specific conversation with pagination
  async getAllMessages({ page = 1, itemsPerPage = 10, conversationId = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-messages?page=${page}&itemsPerPage=${itemsPerPage}&conversationId=${conversationId}`,
    );
    // Check if the response is successful
    if (res.status >= 200 && res.status < 300) {
      // Return the JSON data from the response
      res = await res.json();
      return res;
    }
    // Throw an error if the response status is not in the successful range
    const { message } = await res.json();
    throw new Error(message ?? 'Something Went Wrong');
  },

  // API call to delete a message by ID
  async deleteMessage(id) {
    let res = await Fetch.delete(`${this._url}/delete-message/${id}`);
    // Check if the response is successful
    if (res.status >= 200 && res.status < 300) {
      // Return the JSON data from the response
      res = await res.json();
      return res;
    }
    // Throw an error if the response status is not in the successful range
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },

  // API call to block a user by ID with additional payload data
  async blockUser(id, payload) {
    let res = await Fetch.put(`${this._url}/block-user/${id}`, payload);
    // Check if the response is successful
    if (res.status >= 200 && res.status < 300) {
      // Return the JSON data from the response
      res = await res.json();
      return res;
    }
    // Throw an error if the response status is not in the successful range
    const { message } = await res.json();
    throw new Error(message ?? 'Something went wrong');
  },
};

export default notificationService;

import { useState, useEffect } from 'react'; // React hooks for managing state and side-effects
import { useCancellablePromise } from '../helpers/promiseHandler'; // Custom hook to manage cancellable promises
import { Fetch } from '../helpers/fetchWrapper'; // Fetch helper to handle API requests

const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// 🔹 Notification Service - API interaction logic
const notificationService = {
  // Base URL for the notification service
  _url: `${process.env.NEXT_PUBLIC_NOTIFICATION_URL}`,

  // Function to fetch all notifications based on the search query
  GetAllNotifications(searchQuery, fetch) {
    const [notifications, setNotifications] = useState([]); // State to hold notifications
    const { cancellablePromise } = useCancellablePromise(); // Access cancellable promise function
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track status

    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set loading status when fetching data
      cancellablePromise(this.getAllNotifications(searchQuery)) // Make the cancellable API request
        .then(res => {
          setNotifications(() => res.data.items); // Set fetched notifications
          setNotificationStatus(STATUS.SUCCESS); // Update status to success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Update status to error on failure
    }, [searchQuery, fetch]); // Re-run on change of searchQuery or fetch

    return {
      notification_loading: notificationStatus === STATUS.LOADING, // Loading state for notifications
      notification_error: notificationStatus === STATUS.ERROR, // Error state for notifications
      notification_data: notifications, // Fetched notifications data
    };
  },

  // Function to fetch all messages from a conversation based on search query
  GetAllConversationMessages(searchQuery, fetch) {
    const [messages, setMessages] = useState({
      messages: [],
      totalItems: 0,
    }); // State to hold messages and total item count
    const { cancellablePromise } = useCancellablePromise(); // Access cancellable promise function
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track status

    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set loading status when fetching data
      cancellablePromise(this.getAllConversationMessages(searchQuery)) // Make the cancellable API request
        .then(res => {
          setMessages({
            messages: res.items, // Set fetched messages
            totalItems: res.totalItems, // Set total items count
          });
          setNotificationStatus(STATUS.SUCCESS); // Update status to success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Update status to error on failure
    }, [
      searchQuery?.page,
      searchQuery?.itemsPerPage,
      searchQuery?.author,
      searchQuery?.receiver,
      searchQuery?.conversationId,
      fetch,
    ]); // Re-run on change of searchQuery properties or fetch

    return {
      messages_loading: notificationStatus === STATUS.LOADING, // Loading state for messages
      messages_error: notificationStatus === STATUS.ERROR, // Error state for messages
      messages_data: messages, // Fetched messages data
    };
  },

  // Function to fetch all messages from a community conversation based on search query
  GetAllCommunityConversationMessages(searchQuery, fetch) {
    const [messages, setMessages] = useState({
      messages: [],
      totalItems: 0,
    }); // State to hold messages and total item count
    const { cancellablePromise } = useCancellablePromise(); // Access cancellable promise function
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track status

    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set loading status when fetching data
      cancellablePromise(this.getAllCommunityConversationMessages(searchQuery)) // Make the cancellable API request
        .then(res => {
          setMessages({
            messages: res.items, // Set fetched messages
            totalItems: res.totalItems, // Set total items count
          });
          setNotificationStatus(STATUS.SUCCESS); // Update status to success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Update status to error on failure
    }, [searchQuery?.page, searchQuery?.itemsPerPage, searchQuery?.channelName, searchQuery?.type, fetch]);
    // Re-run on change of searchQuery properties or fetch

    return {
      messages_loading: notificationStatus === STATUS.LOADING, // Loading state for messages
      messages_error: notificationStatus === STATUS.ERROR, // Error state for messages
      messages_data: messages, // Fetched messages data
    };
  },

  // Function to get message reactions for a specific message by ID
  async getMessageReactions(messageId) {
    let res = await Fetch.get(`${this._url}/get-reaction-detail?messageId=${messageId}`); // Fetch reaction data
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Function to get all notifications with pagination
  async getAllNotifications({ page = 1, itemsPerPage = 10 }) {
    let res = await Fetch.get(`${this._url}/notification?page=${page}&itemsPerPage=${itemsPerPage}`); // Fetch notifications
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Function to get all messages from a conversation with pagination and filtering options
  async getAllConversationMessages({ page = 1, itemsPerPage = 10, author = '', receiver = '', conversationId = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-conversation-messages?page=${page}&itemsPerPage=${itemsPerPage}&author=${author}&receiver=${receiver}&conversationId=${conversationId}`,
    ); // Fetch conversation messages with filters
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Function to get all messages from a community conversation with pagination and filtering options
  async getAllCommunityConversationMessages({ page = 1, itemsPerPage = 10, channelName = '', type = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-com-conversation-messages?page=${page}&itemsPerPage=${itemsPerPage}&channelName=${channelName}&type=${type}`,
    ); // Fetch community conversation messages with filters
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Function to mark all notifications as read
  async readAllNotifications() {
    let res = await Fetch.get(`${this._url}/read-all-notification`); // Fetch mark all notifications as read
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Function to report a message with payload
  async reportMessage(payload) {
    let res = await Fetch.post(`${this._url}/report-message`, payload); // Send report message request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something went wrong'); // Throw error if request fails
  },

  // Function to request message unblock with payload
  async requestMessage(payload) {
    let res = await Fetch.post(`${this._url}/unblock-request`, payload); // Send unblock request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse and return the successful response
      return res;
    }
    const { message } = await res.json(); // Parse error message
    throw new Error(message ?? 'Something went wrong'); // Throw error if request fails
  },
};

// Exporting notificationService for use in other parts of the application
export default notificationService;

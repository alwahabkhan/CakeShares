import { useState, useEffect } from 'react';
import { useCancellablePromise } from '../helpers/promiseHandler';
import { Fetch } from '../helpers/fetchWrapper';

// Define possible statuses for the notification service (loading, success, error)
const STATUS = {
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Notification service responsible for interacting with the notification API
const notificationService = {
  // Base URL for API requests related to notifications
  _url: `${process.env.NEXT_PUBLIC_NOTIFICATION_URL}`,

  // Get all notifications based on search query and fetch status
  GetAllNotifications(searchQuery, fetch) {
    const [notifications, setNotifications] = useState([]); // State for storing notifications
    const { cancellablePromise } = useCancellablePromise(); // Cancelling promises to prevent memory leaks
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading on component mount
      cancellablePromise(this.getAllNotifications(searchQuery)) // Fetch notifications
        .then(res => {
          setNotifications(() => res.data.items); // Set notifications on success
          setNotificationStatus(STATUS.SUCCESS); // Set status to success on success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error on failure
    }, [searchQuery, fetch]); // Re-run when searchQuery or fetch changes

    return {
      notification_loading: notificationStatus === STATUS.LOADING, // Check if it's loading
      notification_error: notificationStatus === STATUS.ERROR, // Check if there was an error
      notification_data: notifications, // Provide fetched notification data
    };
  },

  // Get all conversations based on search query and fetch status
  GetAllConversations(searchQuery, fetch) {
    const [conversations, setConversations] = useState({
      conversations: [],
      totalItems: 0,
    }); // State for storing conversations
    const { cancellablePromise } = useCancellablePromise(); // Cancelling promises to prevent memory leaks
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading on component mount
      cancellablePromise(this.getAllConversations(searchQuery)) // Fetch conversations
        .then(res => {
          setConversations({
            conversations: res.items, // Set conversations data on success
            totalItems: res.totalItems, // Set total items count
          });
          setNotificationStatus(STATUS.SUCCESS); // Set status to success on success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error on failure
    }, [
      searchQuery?.page,
      searchQuery?.itemsPerPage,
      searchQuery?.type,
      searchQuery?.searchText,
      fetch,
    ]); // Re-run when searchQuery parameters or fetch changes

    return {
      conversations_loading: notificationStatus === STATUS.LOADING, // Check if it's loading
      conversations_error: notificationStatus === STATUS.ERROR, // Check if there was an error
      conversations_data: conversations, // Provide fetched conversations data
    };
  },

  // Get all conversation messages based on search query and fetch status
  GetAllConversationMessages(searchQuery, fetch, chosenChatDetails) {
    const [messages, setMessages] = useState({
      messages: [],
      totalItems: 0,
    }); // State for storing messages
    const { cancellablePromise } = useCancellablePromise(); // Cancelling promises to prevent memory leaks
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading on component mount
      cancellablePromise(this.getAllConversationMessages(searchQuery)) // Fetch messages
        .then(res => {
          setMessages({
            messages: res.items, // Set messages on success
            totalItems: res.totalItems, // Set total items count
          });
          setNotificationStatus(STATUS.SUCCESS); // Set status to success on success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error on failure
    }, [
      searchQuery?.page,
      searchQuery?.itemsPerPage,
      searchQuery?.author,
      searchQuery?.receiver,
      searchQuery?.conversationId,
      chosenChatDetails?.conversationId,
      fetch,
    ]); // Re-run when searchQuery or chosenChatDetails change

    return {
      messages_loading: notificationStatus === STATUS.LOADING, // Check if it's loading
      messages_error: notificationStatus === STATUS.ERROR, // Check if there was an error
      messages_data: messages, // Provide fetched messages data
    };
  },

  // Get all community conversation messages based on search query and fetch status
  GetAllCommunityConversationMessages(searchQuery, fetch) {
    const [messages, setMessages] = useState({
      messages: [],
      totalItems: 0,
    }); // State for storing messages
    const { cancellablePromise } = useCancellablePromise(); // Cancelling promises to prevent memory leaks
    const [notificationStatus, setNotificationStatus] = useState(STATUS.LOADING); // State to track loading status
    useEffect(() => {
      setNotificationStatus(STATUS.LOADING); // Set status to loading on component mount
      cancellablePromise(this.getAllCommunityConversationMessages(searchQuery)) // Fetch community conversation messages
        .then(res => {
          setMessages({
            messages: res.items, // Set messages on success
            totalItems: res.totalItems, // Set total items count
          });
          setNotificationStatus(STATUS.SUCCESS); // Set status to success on success
        })
        .catch(() => setNotificationStatus(STATUS.ERROR)); // Set status to error on failure
    }, [
      searchQuery?.page,
      searchQuery?.itemsPerPage,
      searchQuery?.conversationId,
      searchQuery?.type,
      fetch,
    ]); // Re-run when searchQuery parameters change

    return {
      messages_loading: notificationStatus === STATUS.LOADING, // Check if it's loading
      messages_error: notificationStatus === STATUS.ERROR, // Check if there was an error
      messages_data: messages, // Provide fetched messages data
    };
  },

  // Fetch method to get all notifications from the API
  async getAllNotifications({ page = 1, itemsPerPage = 10 }) {
    let res = await Fetch.get(`${this._url}/notification?page=${page}&itemsPerPage=${itemsPerPage}`); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to get message reactions based on message ID
  async getMessageReactions(messageId) {
    let res = await Fetch.get(`${this._url}/get-reaction-detail?messageId=${messageId}`); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to get unread message counts based on search query
  async getUnreadCounts({ page = 1, itemsPerPage = 10, type = '', searchText = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-unread-count?page=${page}&itemsPerPage=${itemsPerPage}&type=${type}&searchText=${searchText}`,
    ); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to get all conversation messages based on search query
  async getAllConversationMessages({ page = 1, itemsPerPage = 10, author = '', receiver = '', conversationId = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-conversation-messages?page=${page}&itemsPerPage=${itemsPerPage}&author=${author}&receiver=${receiver}&conversationId=${conversationId}`,
    ); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to get all conversations based on search query
  async getAllConversations({ page = 1, itemsPerPage = 10, type = '', searchText = '' }) {
    let res = await Fetch.get(
      `${this._url}/get-all-conversations?page=${page}&itemsPerPage=${itemsPerPage}&type=${type}&searchText=${searchText}`,
    ); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to mark all notifications as read
  async readAllNotifications() {
    let res = await Fetch.get(`${this._url}/read-all-notification`); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to get all community conversation messages based on search query
  async getAllCommunityConversationMessages({ page = 1, itemsPerPage = 10, conversationId = '', type }) {
    let res = await Fetch.get(
      `${this._url}/get-com-conversation-messages?page=${page}&itemsPerPage=${itemsPerPage}&conversationId=${conversationId}&type=${type}`,
    ); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something Went Wrong'); // Throw error if request fails
  },

  // Fetch method to report a message
  async reportMessage(payload) {
    let res = await Fetch.post(`${this._url}/report-message`, payload); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something went wrong'); // Throw error if request fails
  },

  // Fetch method to send unblock request for a message
  async requestMessage(payload) {
    let res = await Fetch.post(`${this._url}/unblock-message`, payload); // Make API request
    if (res.status >= 200 && res.status < 300) {
      res = await res.json(); // Parse response if successful
      return res;
    }
    const { message } = await res.json(); // Get error message from response
    throw new Error(message ?? 'Something went wrong'); // Throw error if request fails
  },
};

export default notificationService;

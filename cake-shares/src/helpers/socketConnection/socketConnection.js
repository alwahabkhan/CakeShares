import { io } from 'socket.io-client'; // Importing the socket.io-client to establish a socket connection
import { clearCookie } from '../common'; // Importing the clearCookie function to handle cookie clearing
let socket = null; // Declaring a variable to hold the socket connection

// Function to establish a connection with the socket server
export const connectionWithSocketServer = token => {
  const jwtToken = token; // Storing the provided token for authentication

  // Initializing the socket connection with the backend server
  socket = io(process.env.NEXT_PUBLIC_BACKEND_ORIGIN, {
    path: '/websocket',
    auth: {
      token: jwtToken, // Passing the authentication token to the server
      type: 'user', // Setting the type of the user
    },
  });

  // Event listener for when the user successfully connects to the server
  socket.on('connect', () => {
    console.log('User Connected'); // Log message indicating the user is connected
  });

  // Event listener for receiving the list of online users from the server
  socket.on('online-users', data => {
    const { onlineUsers } = data;
    window.dispatchEvent(new CustomEvent('online_users', { detail: [...onlineUsers] })); // Dispatching event with online users data
  });

  // Event listener for receiving direct chat history
  socket.on('direct-chat-history', async data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('direct_chat_history', { detail: { ...data } })); // Dispatching event with direct chat history
    }
  });

  // Event listener for receiving reactions added in chat
  socket.on('reaction-added', async data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('reaction-added', { detail: { ...data } })); // Dispatching event with reaction data
    }
  });

  // Event listener for logging out the user, clearing cookies, and redirecting to the homepage
  socket.on('logout-user', data => {
    if (socket && data) {
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE); // Clearing token cookie
      clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE); // Clearing allowed pages cookie
      clearCookie(process.env.NEXT_PUBLIC_USER_TYPE_COOKIE); // Clearing user type cookie
      window.location.href = '/'; // Redirecting to the homepage
    }
  });

  // Event listener for receiving added group reactions
  socket.on('added-group-reaction', data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('added-group-reaction', { detail: { ...data } })); // Dispatching event with group reaction data
    }
  });

  // Event listener for receiving a response to the seen message request
  socket.on('seen-message-response', data => {
    window.dispatchEvent(new CustomEvent('seen_message_response', { detail: { ...data } })); // Dispatching event with seen message response
  });

  // Event listener for receiving common message history
  socket.on('com-message-history', data => {
    window.dispatchEvent(new CustomEvent('com_message_history', { detail: { ...data } })); // Dispatching event with common message history
  });

  // Event listener for receiving pool responses
  socket.on('pool-response', data => {
    window.dispatchEvent(new CustomEvent('pool_response', { detail: { ...data } })); // Dispatching event with pool response data
  });

  // Event listener for receiving user updates
  socket.on('userUpdated', data => {
    onUserUpdated(data); // Calling the function to handle user updates
  });

  // Event listener for receiving buyer notifications
  socket.on('buyerNotification', data => {
    window.dispatchEvent(new CustomEvent('buyer_notification', { detail: data })); // Dispatching event with buyer notification data
  });

  // Event listener for when the user disconnects from the server
  socket.on('disconnect', () => {
    console.log('User disconnect'); // Log message indicating the user is disconnected
  });
};

// Function to get the current socket server instance
export const socketServer = () => socket;

// Function to send a direct message through the socket connection
export const sendDirectMessage = data => {
  if (socket && data) {
    socket.emit('direct-message', data); // Emitting the 'direct-message' event with the provided data
  }
};

// Function to send a private reaction through the socket connection
export const sendPrivateReaction = data => {
  if (socket && data) {
    socket.emit('private-reaction', data); // Emitting the 'private-reaction' event with the provided data
  }
};

// Function to send a group reaction through the socket connection
export const sendGroupReaction = data => {
  if (socket && data) {
    socket.emit('group-reaction', data); // Emitting the 'group-reaction' event with the provided data
  }
};

// Function to start a chat through the socket connection
export const startChat = data => {
  if (socket && data) {
    socket.emit('startChat', data); // Emitting the 'startChat' event with the provided data
  }
};

// Function to end a chat through the socket connection
export const endChat = data => {
  if (socket && data) {
    socket.emit('endChat', data); // Emitting the 'endChat' event with the provided data
  }
};

// Function to join a group chat through the socket connection
export const joinGroupChat = data => {
  if (socket && data) {
    socket.emit('joinGroupChat', data); // Emitting the 'joinGroupChat' event with the provided data
  }
};

// Function to leave a group chat through the socket connection
export const leaveGroupChat = data => {
  if (socket && data) {
    socket.emit('leaveGroupChat', data); // Emitting the 'leaveGroupChat' event with the provided data
  }
};

// Function to set a message as seen
export const setSeenMessage = data => {
  if (data && socket) {
    socket?.emit('get-seen-message', data); // Emitting the 'get-seen-message' event with the provided data
  }
};

// Function to send a common message through the socket connection
export const sendComMsg = data => {
  if (data && socket) {
    socket?.emit('send-com-msg', data); // Emitting the 'send-com-msg' event with the provided data
  }
};

// Function to set a common message as seen
export const setComSeenMsg = data => {
  if (data && socket) {
    socket?.emit('send-com-seen-msg', data); // Emitting the 'send-com-seen-msg' event with the provided data
  }
};

// Function to cast a pool vote through the socket connection
export const castPoolVote = data => {
  if (data && socket) {
    socket?.emit('cast-pool-vote', data); // Emitting the 'cast-pool-vote' event with the provided data
  }
};

// Function to clear pool votes through the socket connection
export const clearPoolVotes = data => {
  if (data && socket) {
    socket?.emit('clear-pool-votes', data); // Emitting the 'clear-pool-votes' event with the provided data
  }
};

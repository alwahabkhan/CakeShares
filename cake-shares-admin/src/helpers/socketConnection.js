import { io } from 'socket.io-client';
import { clearCookie } from './common';

let socket = null; // Socket instance initialized to null

// Function to initialize connection with socket server using JWT token
export const connectionWithSocketServer = token => {
  const jwtToken = token;

  // Create a socket connection with auth and custom path
  socket = io(process.env.NEXT_PUBLIC_BACKEND_ORIGIN, {
    path: '/websocket',
    auth: {
      token: jwtToken,
      type: 'user',
    },
  });

  // Listener: on successful connection
  socket.on('connect', () => {
    console.log('User Connected');
  });

  // Listener: receives the list of currently online users
  socket.on('online-users', data => {
    const { onlineUsers } = data;
    // Dispatch custom event with online users data
    window.dispatchEvent(new CustomEvent('online_users', { detail: [...onlineUsers] }));
  });

  // Listener: handles direct chat history and dispatches event
  socket.on('direct-chat-history', data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('direct_chat_history', { detail: { ...data } }));
    }
  });

  // Listener: handles private message reactions
  socket.on('reaction-added', async data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('reaction-added', { detail: { ...data } }));
    }
  });

  // Listener: handles group chat message reactions
  socket.on('added-group-reaction', async data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('added-group-reaction', { detail: { ...data } }));
    }
  });

  // Listener: dispatch event when message is seen
  socket.on('seen-message-response', data => {
    window.dispatchEvent(new CustomEvent('seen_message_response', { detail: { ...data } }));
  });

  // Listener: handles community message history
  socket.on('com-message-history', data => {
    window.dispatchEvent(new CustomEvent('com_message_history', { detail: { ...data } }));
  });

  // Listener: pool vote response handler
  socket.on('pool-response', data => {
    window.dispatchEvent(new CustomEvent('pool_response', { detail: { ...data } }));
  });

  // Listener: handles forced user logout
  socket.on('logout-user', data => {
    if (socket && data) {
      // Clear all authentication-related cookies
      clearCookie(process.env.NEXT_PUBLIC_TOKEN_COOKIE);
      clearCookie(process.env.NEXT_PUBLIC_ALLOWED_PAGES_COOKIE);
      clearCookie(process.env.NEXT_PUBLIC_USER_TYPE_COOKIE);
      // Redirect user to sign-in page
      window.location.href = '/sign-in';
    }
  });

  // Listener: user joins a channel room
  socket.on('join-channel-room', data => {
    socket.emit('joinRoom', data);
  });

  // Listener: user profile or data gets updated
  socket.on('userUpdated', data => {
    onUserUpdated(data);
  });

  // Listener: notification for seller
  socket.on('sellerNotification', data => {
    window.dispatchEvent(new CustomEvent('seller_notification', { detail: data }));
  });

  // Listener: socket disconnected
  socket.on('disconnect', () => {
    console.log('User disconnect');
  });
};

// Getter function to access the socket instance
export const socketServer = () => socket;

// Emit: send a direct message to a specific user
export const sendDirectMessage = data => {
  if (socket && data) {
    socket.emit('direct-message', data);
  }
};

// Emit: initiate chat with another user
export const startChat = data => {
  if (socket && data) {
    socket.emit('startChat', data);
  }
};

// Emit: end a chat session
export const endChat = data => {
  if (socket && data) {
    socket.emit('endChat', data);
  }
};

// Emit: join a group chat
export const joinGroupChat = data => {
  if (socket && data) {
    socket.emit('joinGroupChat', data);
  }
};

// Emit: leave a group chat
export const leaveGroupChat = data => {
  if (socket && data) {
    socket.emit('leaveGroupChat', data);
  }
};

// Emit: mark messages as seen
export const setSeenMessage = data => {
  if (data && socket) {
    socket?.emit('get-seen-message', data);
  }
};

// Emit: send a reaction in private chat
export const sendPrivateReaction = data => {
  if (socket && data) {
    socket.emit('private-reaction', data);
  }
};

// Emit: send a reaction in group chat
export const sendGroupReaction = data => {
  if (socket && data) {
    socket.emit('group-reaction', data);
  }
};

// Emit: send a message in community chat
export const sendComMsg = data => {
  if (data && socket) {
    socket?.emit('send-com-msg', data);
  }
};

// Emit: mark community message as seen
export const setComSeenMsg = data => {
  if (data && socket) {
    socket?.emit('send-com-seen-msg', data);
  }
};

// Emit: cast a vote in a poll
export const castPoolVote = data => {
  if (data && socket) {
    socket?.emit('cast-pool-vote', data);
  }
};

// Emit: clear votes from a poll
export const clearPoolVotes = data => {
  if (data && socket) {
    socket?.emit('clear-pool-votes', data);
  }
};

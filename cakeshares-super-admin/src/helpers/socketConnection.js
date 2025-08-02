import { io } from 'socket.io-client';
let socket = null;

// Function to initialize socket connection with the backend server using token
export const connectionWithSocketServer = token => {
  const jwtToken = token;

  // Create socket connection with authentication and custom path
  socket = io(process.env.NEXT_PUBLIC_BACKEND_ORIGIN, {
    path: '/websocket',
    auth: {
      token: jwtToken,
      type: 'admin',
    },
  });

  // Event listener for successful connection
  socket.on('connect', () => {
    console.log('User Connected');
  });

  // Listen for online users and dispatch them to window event
  socket.on('online-users', data => {
    const { onlineUsers } = data;
    window.dispatchEvent(new CustomEvent('online_users', { detail: [...onlineUsers] }));
  });

  // Listen for individual reaction addition and dispatch it
  socket.on('reaction-added', async data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('reaction-added', { detail: { ...data } }));
    }
  });

  // Listen for group reaction addition and dispatch it
  socket.on('added-group-reaction', async data => {
    if (socket && data) {
      window.dispatchEvent(new CustomEvent('added-group-reaction', { detail: { ...data } }));
    }
  });

  // Listen for seen message response and dispatch it
  socket.on('seen-message-response', data => {
    window.dispatchEvent(new CustomEvent('seen_message_response', { detail: { ...data } }));
  });

  // Listen for community message history and dispatch it
  socket.on('com-message-history', data => {
    window.dispatchEvent(new CustomEvent('com_message_history', { detail: { ...data } }));
  });

  // Listen for pool vote responses and dispatch them
  socket.on('pool-response', data => {
    window.dispatchEvent(new CustomEvent('pool_response', { detail: { ...data } }));
  });

  // Join a specific room/channel when requested
  socket.on('join-channel-room', data => {
    socket.emit('joinRoom', data);
  });

  // Listen for admin-specific notifications and dispatch them
  socket.on('adminNotification', data => {
    console.log('DATA: ', data);
    window.dispatchEvent(new CustomEvent('admin_notification', { detail: data }));
  });

  // Event listener for disconnection
  socket.on('disconnect', () => {
    console.log('User disconnect');
  });
};

// Function to return the current socket instance
export const socketServer = () => socket;

// Function to emit start chat event
export const startChat = data => {
  if (socket && data) {
    socket.emit('startChat', data);
  }
};

// Function to emit end chat event
export const endChat = data => {
  if (socket && data) {
    socket.emit('endChat', data);
  }
};

// Function to join group chat
export const joinGroupChat = data => {
  if (socket && data) {
    socket.emit('joinGroupChat', data);
  }
};

// Function to leave group chat
export const leaveGroupChat = data => {
  if (socket && data) {
    socket.emit('leaveGroupChat', data);
  }
};

// Function to emit seen message event
export const setSeenMessage = data => {
  if (data && socket) {
    socket?.emit('get-seen-message', data);
  }
};

// Function to emit group reaction
export const sendGroupReaction = data => {
  if (socket && data) {
    socket.emit('group-reaction', data);
  }
};

// Function to send a community message
export const sendComMsg = data => {
  if (data && socket) {
    socket?.emit('send-com-msg', data);
  }
};

// Function to mark community message as seen
export const setComSeenMsg = data => {
  if (data && socket) {
    socket?.emit('send-com-seen-msg', data);
  }
};

// Function to emit cast pool vote event
export const castPoolVote = data => {
  if (data && socket) {
    socket?.emit('cast-pool-vote', data);
  }
};

// Function to emit clear pool votes event
export const clearPoolVotes = data => {
  if (data && socket) {
    socket?.emit('clear-pool-votes', data);
  }
};

// Import required modules and handler functions
const { Server } = require('socket.io');
const { setSocketServerInstance, getOnlineUsers } = require('./socketHandlers/socketStore.js');
const { socketAuth } = require('./socketHandlers/socketAuth.js');
const { disconnectHandler } = require('./socketHandlers/disconnectHandler.js');
const { newConnectionHandler } = require('./socketHandlers/newConnectionHandler.js');
const directMessageHandler = require('./socketHandlers/directMessageHandler.js');
const { updateSeenReceipt } = require('./socketHandlers/updateChats.js');
const { updateComMsgHistory, updateComSeenMsg, castPoolVote, clearPoolVotes } = require('./socketHandlers/communityMsgHandler.js');
const toggleRooms = require('./socketHandlers/toggleRooms.js');
const { privateReaction, groupReaction } = require('./socketHandlers/chatReactionHandler.js');

// Main function to initialize socket server
const registerSocketServer = (server, allowedOrigins) => {
  // Create a new Socket.IO server instance with CORS configuration
  const io = new Server(server, {
    path: '/websocket',
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH'],
    },
  });

  // Object to manage active 1-on-1 chats
  let activeChats = {};

  // Object to manage group chats
  let groupChats = {};

  // Store the socket server instance globally
  setSocketServerInstance(io);

  // Middleware to handle socket authentication
  io.use((socket, next) => {
    socketAuth(socket, next);
  });

  // Emit list of online users to all connected clients
  const emitOnlineUsers = () => {
    const onlineUsers = getOnlineUsers();
    io.emit('online-users', { onlineUsers });
  };

  // Handle client socket connection
  io.on('connection', socket => {
    console.log('A client connected:', socket.id);
    
    // Handle new user connection
    newConnectionHandler(socket, io);
    emitOnlineUsers();
    toggleRooms(socket?.user?.id, socket, 'join');

    // Event to start a one-to-one chat
    socket.on('startChat', data => {
      console.log('startChat');
      const { author, receiver } = data;
      activeChats[author] = receiver;
      //activeChats[receiver] = author;
    });

    // Event to end a one-to-one chat
    socket.on('endChat', data => {
      const { author, receiver } = data;
      if (activeChats[author] === receiver) {
        delete activeChats[author];
      }
    });

    // Event for sending direct messages
    socket.on('direct-message', data => {
      const { author, receiver } = data;
      const recipientChatPartner = activeChats[receiver];

      let inChat = false;
      if (recipientChatPartner !== author) {
        console.log('Send notification');
        inChat = false;
      } else {
        console.log('Both users are in the chat');
        inChat = true;
      }

      directMessageHandler(data, inChat);
    });

    // Event to handle group reactions
    socket.on('group-reaction', data => {
      groupReaction(data);
    });

    // Event to handle private reactions
    socket.on('private-reaction', data => {
      privateReaction(data);
    });

    // Event to update seen receipt of messages
    socket.on('get-seen-message', data => {
      updateSeenReceipt(data);
    });

    // Event to send a community message
    socket.on('send-com-msg', data => {
      const { channelName, author } = data;

      let inGroupsChat = [];
      if (channelName) {
        const group = groupChats[channelName];
        if (group && group instanceof Set) {
          const groupUsers = Array.from(group);
          inGroupsChat = groupUsers?.filter(id => id !== author);
          console.log('Receivers in the group chat:', inGroupsChat, group);
        }
      }

      updateComMsgHistory(data, socket, inGroupsChat);
    });

    // User joins a group chat
    socket.on('joinGroupChat', ({ userId, groupId }) => {
      console.log('join chat', userId, groupId);
      if (!groupChats[groupId]) {
        groupChats[groupId] = new Set();
      }
      groupChats[groupId].add(userId);
    });

    // User leaves a group chat
    socket.on('leaveGroupChat', ({ userId, groupId }) => {
      console.log('lev chat', userId, groupId);
      if (groupChats[groupId]) {
        groupChats[groupId].delete(userId);
        if (groupChats[groupId].size === 0) {
          delete groupChats[groupId];
        }
      }
    });

    // Event to update seen community messages
    socket.on('send-com-seen-msg', data => {
      updateComSeenMsg(data, socket);
    });

    // Event to cast a vote in a poll
    socket.on('cast-pool-vote', data => {
      castPoolVote(data, socket);
    });

    // Event to clear votes in a poll
    socket.on('clear-pool-votes', data => {
      clearPoolVotes(data, socket);
    });

    // Event to join a custom room
    socket.on('joinRoom', data => {
      socket.join(data?.room_id);
    });

    // Handle client disconnect
    socket.on('disconnect', reason => {
      console.log('A client disconnected:', socket.id, 'Reason:', reason);
      disconnectHandler(socket);
      toggleRooms(socket.user?.id, socket, 'leave');

      // Cleanup one-to-one chats
      for (const [author, receiver] of Object.entries(activeChats)) {
        if (author === socket.id || receiver === socket.id) {
          delete activeChats[author];
          delete activeChats[receiver];
        }
      }

      // Cleanup user from group chats
      for (const groupId in groupChats) {
        if (groupChats.hasOwnProperty(groupId)) {
          if (groupChats[groupId].has(socket.user?.id)) {
            groupChats[groupId].delete(socket.user?.id);
            if (groupChats[groupId].size === 0) {
              delete groupChats[groupId];
            }
          }
        }
      }
    });
  });

  // Emit online users every 8 seconds
  setInterval(() => {
    emitOnlineUsers();
  }, 1000 * 8);
};

// Export the function for use in other parts of the application
module.exports = { registerSocketServer };

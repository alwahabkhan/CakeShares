const connectedUsers = new Map();  // Create a Map to store connected users, where the key is the socket ID and the value is an object containing user details
let io = null;  // Initialize the io variable to hold the socket server instance

// Function to set the socket server instance (to be used for emitting events to clients)
const setSocketServerInstance = ioInstance => {
  io = ioInstance;  // Assign the passed socket server instance to the global io variable
};

// Function to get the current socket server instance
const getSocketServerInstance = () => io;  // Return the socket server instance

// Function to add a new connected user to the connectedUsers map
const addNewConnectedUser = ({ socketId, userId, type }) => {
  // Loop through existing connected users and remove any previous connection for the same user
  for (const [key, value] of connectedUsers.entries()) {
    if (value.id === userId) {
      connectedUsers.delete(key);  // Remove the previous connection for the same user
      break;
    }
  }

  // Add the new user connection to the Map with socketId as the key and user details as the value
  connectedUsers.set(socketId, { id: userId, type });
};

// Function to remove a connected user by socketId
const removeConnectedUser = socketId => {
  // If the socketId exists in the connected users map, delete it
  if (connectedUsers.has(socketId)) {
    connectedUsers.delete(socketId);
  }
};

// Function to get a list of online users (returns an array of user ids and types)
const getOnlineUsers = () => {
  const onlineUsers = [];  // Initialize an array to store online users

  // Loop through connected users and add each user's id and type to the onlineUsers array
  connectedUsers.forEach(value => {
    onlineUsers.push({ id: value?.id, type: value.type });
  });

  return onlineUsers;  // Return the array of online users
};

// Function to get active connections for a specific user (returns an array of connections)
const getActiveConnections = userId => {
  const activeConnections = [];  // Initialize an array to store active connections

  // Loop through the connected users and find all connections for the specified userId
  connectedUsers.forEach((key, value) => {
    if (key.id === userId) {
      activeConnections.push(value);  // Add the active connection to the array
    }
  });

  return activeConnections;  // Return the array of active connections for the user
};

// Function to get the active user by userId (returns the user's connection data)
const getActiveUsers = userId => {
  let socketId = null;  // Initialize socketId to null

  // Loop through the connected users and find the user with the specified userId
  connectedUsers.forEach(value => {
    if (value.id === userId) {
      socketId = value;  // Assign the connection data to socketId
    }
  });

  return socketId;  // Return the active user's connection data
};

// Function to get the socketId for a user based on userId
const getSocketIdByUserId = (userId) => {
  let socketId = null;  // Initialize socketId to null

  // Loop through the connected users and find the socketId for the specified userId
  connectedUsers.forEach((value, key) => {
    if (value.id === userId) {
      socketId = key;  // Assign the socketId for the user
    }
  });

  return socketId;  // Return the socketId for the user
};

// Export the functions for external use
module.exports = {
  setSocketServerInstance,
  getSocketServerInstance,
  addNewConnectedUser,
  removeConnectedUser,
  getOnlineUsers,
  getActiveConnections,
  getActiveUsers,
  getSocketIdByUserId
};

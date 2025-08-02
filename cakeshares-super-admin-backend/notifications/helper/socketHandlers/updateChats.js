const notificationHandler = require('./notificationHandler'); // Import the function for sending notifications
const serverStore = require('./socketStore'); // Import server-side socket storage and handlers
const { CONVERSATION, MESSAGE } = global; // Destructure global models for conversation and message

// Function to update chat history and emit updated messages to participants
const updateChatHistory = async (conversationId, messageId, content, inChat) => {
  // Find message by ID and populate author and receiver fields
  const tempMessage = await MESSAGE.findById(messageId)
    .populate({ path: 'author._id', select: 'fullName username profilePicture' })
    .populate({ path: 'receiver._id', select: 'fullName username profilePicture type' })
    .lean();

  // Replace nested objects with their actual _id values
  tempMessage.author = tempMessage.author._id;
  tempMessage.receiver = tempMessage.receiver._id;

  // Find the conversation, populate necessary fields but exclude messages
  const conversation = await CONVERSATION.findOne({
    _id: conversationId,
    type: 'PERSONAL_CHAT',
  })
    .populate([
      { path: 'initBy._id' },
      { path: 'participants._id' },
      { path: 'type' },
    ])
    .select('-messages')
    .lean();

  // Flatten the initBy and participants fields to contain only _id
  conversation.initBy = conversation.initBy._id;
  conversation.participants = conversation.participants.map(_ => _._id);

  // If conversation exists, send the updated chat to all active participants
  if (conversation) {
    const io = serverStore.getSocketServerInstance(); // Get socket server instance
    conversation.participants.forEach(participant => {
      const activeConnections = serverStore.getActiveConnections(participant?._id?.toString()); // Get user's active socket connections
      activeConnections.forEach(socketId => {
        io.to(socketId).emit('direct-chat-history', {
          message: tempMessage,
          participants: conversation.participants.map(part => part?._id),
          conversationId: conversation?._id,
        });
      });
    });
  }

  // If the receiver is not currently in chat, send a notification
  if (!inChat) {
    let receiverData = tempMessage.receiver;
    await notificationHandler(conversation, receiverData, content, '', '', '');
  }
};

// Function to send a seen receipt to the message author
const sendSeenReceipt = async data => {
  const { message } = data;

  // Find the current message and populate necessary fields
  const currentMessage = await MESSAGE.findById(message?._id)
    .populate({ path: 'author._id', select: 'fullName username profilePicture' })
    .populate({ path: 'receiver._id', select: 'fullName username profilePicture' })
    .populate({ path: 'receivers._id', select: 'fullName username profilePicture' })
    .lean();

  // Flatten author and receiver fields
  currentMessage.author = currentMessage.author._id;
  currentMessage.receiver = currentMessage.receiver._id;

  // If message is read by multiple users, extract only their _id
  if (currentMessage?.readBy?.length > 0) {
    currentMessage.readBy = currentMessage.readBy.map(_ => _._id);
  }

  // If group receivers are present, extract their _id
  if (currentMessage?.receivers?.length > 0) {
    currentMessage.receivers = currentMessage.receivers.map(_ => _._id);
  }

  const io = serverStore.getSocketServerInstance(); // Get socket server instance
  const authorList = serverStore.getActiveConnections(currentMessage?.author?._id?.toString()); // Get socket connections for author

  // Send seen-message-response to each active connection of the author
  authorList.forEach(authorId => {
    io.to(authorId).emit('seen-message-response', currentMessage);
  });
};

// Function to update the database with seen receipt and notify the sender
const updateSeenReceipt = async data => {
  const { conversationId, user, message, type } = data;

  // Update the message's readBy array with the new reader's ID and type
  await MESSAGE.findOneAndUpdate(
    { _id: message?._id?.toString(), conversationId: conversationId?.toString() },
    {
      $push: { readBy: { _id: user, model_type: type } },
    },
  );

  // Call function to emit seen message response to the author
  await sendSeenReceipt(data);
};

// Export the functions for use in other modules
module.exports = {
  updateChatHistory,
  updateSeenReceipt,
};

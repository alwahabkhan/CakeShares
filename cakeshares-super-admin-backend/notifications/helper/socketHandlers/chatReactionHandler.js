const { MESSAGE } = global; // Accessing the MESSAGE model from the global object
const serverStore = require('./socketStore'); // Importing serverStore module for socket operations

// Function to handle private reactions (reactions between two users)
const privateReaction = async data => {
  try {
    // Destructuring data object to extract necessary information
    const { reaction, messageId, receiverId, senderId } = data;

    // Updating the reaction for the specified message in the database
    await MESSAGE.findOneAndUpdate({ _id: messageId }, { $set: { reaction } });

    // Getting the socket server instance
    const io = serverStore.getSocketServerInstance();

    // Finding the sender's active socket connection and emitting the reaction to them
    const findSender = serverStore.getActiveConnections(senderId);
    io.to(findSender[0]).emit('reaction-added', {
      reaction,
      messageId,
    });

    // Finding the receiver's active socket connection and emitting the reaction to them
    const findAuthor = serverStore.getActiveConnections(receiverId);
    io.to(findAuthor[0]).emit('reaction-added', {
      reaction,
      messageId,
    });
  } catch (error) {
    console.log(error); // Logging any error that occurs during the process
  }
};

// Function to handle group reactions (reactions in group chats)
const groupReaction = async data => {
  try {
    // Destructuring data object to extract necessary information
    const { reaction, messageId, senderId, channelName } = data;

    // Checking if the sender has already reacted to this message
    const reactionAvailable = await MESSAGE.findOne({ _id: messageId, 'reactions.senderId._id': senderId._id });
    let message;
    if (reactionAvailable) {
      // If the sender has already reacted, updating their existing reaction
      message = await MESSAGE.findOneAndUpdate({ _id: messageId, 'reactions.senderId._id': senderId._id }, { $set: { 'reactions.$.reaction': reaction } }, { new: true });
    } else {
      // If the sender has not reacted, adding a new reaction
      message = await MESSAGE.findOneAndUpdate({ _id: messageId }, { $push: { reactions: { reaction, senderId } } }, { new: true });
    }

    // Getting the socket server instance
    const io = serverStore.getSocketServerInstance();

    // Emitting the updated reactions to the group channel
    io.to(channelName).emit('added-group-reaction', { reactions: message.reactions, messageId });
  } catch (error) {
    console.log(error); // Logging any error that occurs during the process
  }
};

// Exporting both functions so they can be used in other parts of the application
module.exports = { privateReaction, groupReaction };

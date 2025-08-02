const { CONVERSATION, MESSAGE } = global;  // Destructure global objects for CONVERSATION and MESSAGE models
const chatUpdates = require('./updateChats');  // Import the chat update utility for handling chat history updates

// Direct message handler function that processes direct messages between users
const directMessageHandler = async (data, inChat) => {
  try {
    const { receiver, content, author } = data;  // Destructure data to get receiver, content, and author

    // Check if a conversation already exists between the author and receiver
    let conversation = await CONVERSATION.findOne({
      participants: {  // Look for a conversation where both participants are present
        $all: [
          { _id: author, model_type: 'user' },  // Author must be part of the conversation
          { _id: receiver, model_type: 'user' },  // Receiver must be part of the conversation
        ],
      },
      type: 'PERSONAL_CHAT',  // Ensure the conversation is a personal chat
    });

    // If no conversation exists, create a new one
    if (!conversation) {
      conversation = await CONVERSATION.create({
        participants: [  // The participants in the conversation
          { _id: author, model_type: 'user' },  // Add the author
          { _id: receiver, model_type: 'user' },  // Add the receiver
        ],
        initBy: { _id: author, model_type: 'user' },  // Set the author as the initiator of the conversation
        type: 'PERSONAL_CHAT',  // Specify that this is a personal chat
      });
    }

    // Create a new message in the conversation
    const message = await MESSAGE.create({
      content,  // The content of the message
      author: { _id: author, model_type: 'user' },  // Author of the message
      type: 'DIRECT_MESSAGE',  // Type of the message (direct message)
      receiver: { _id: receiver, model_type: 'user' },  // Receiver of the message
      conversationId: conversation?._id,  // Associate the message with the conversation ID
    });

    // Add the message ID to the conversation's message array
    conversation.messages.push(message?._id);

    // Save the updated conversation
    await conversation.save();

    // Update the chat history with the new message
    chatUpdates.updateChatHistory(conversation._id.toString(), message?._id, content, inChat);
  } catch (err) {
    console.log(err);  // Log any errors that occur during the process
  }
};

module.exports = directMessageHandler;  // Export the directMessageHandler function for use in other parts of the application

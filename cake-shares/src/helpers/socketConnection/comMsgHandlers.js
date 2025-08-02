import { setComSeenMsg } from './socketConnection'; // Import the setComSeenMsg function to mark a message as seen

// Function to update the chat history if the conversation is active
export const updateChatIfActive = data => {
  const { participants, message, conversationId, user, setChatMessages } = data;

  const loggedInUser = user; // Store logged-in user's information
  const usersInConversation = [...participants, loggedInUser._id]; // Create an array of participants and logged-in user ID

  // Check if participants exist and call the function to update chat history if the conversation is active
  if (participants) {
    updateChatHistoryIfSameConversationActive({
      participants,
      usersInConversation,
      message,
      conversationId,
      loggedInUser,
      setChatMessages,
    });
  } else {
    // Log an error if there are no participants in the conversation
    console.error('error is in updateDirectChatHistoryIfActive');
  }
};

// Function to update chat history if the conversation is the same and active
const updateChatHistoryIfSameConversationActive = ({
  participants,
  usersInConversation,
  message,
  conversationId,
  loggedInUser,
  setChatMessages,
}) => {
  // Check if participants or users in conversation are not arrays, log an error
  if (!Array.isArray(participants) || !Array.isArray(usersInConversation)) {
    console.error('Participants or Users in Conversation is not an array');
  }

  // Check if all participants in the conversation are included in the users in conversation
  const allParticipantsIncluded = participants.every(participantId => usersInConversation.includes(participantId));

  // If not all participants are included, exit the function
  if (!allParticipantsIncluded) return;

  // If the logged-in user is not the author of the message, mark the message as seen
  if (loggedInUser?._id !== message?.author?._id) {
    setComSeenMsg({
      conversationId,
      user: loggedInUser?._id,
      messageId: message?._id,
      type: 'user', // Set type as 'user' for marking the message as seen
    });
  }

  // Update the chat messages by adding the new message and removing duplicates
  setChatMessages(prev => {
    return removeDuplicates([...prev, message], '_id');
  });
};

// Function to remove duplicate messages based on a specific property (e.g., _id)
function removeDuplicates(array, propertyName) {
  return Object.values(
    array.reduce(function (unique, current) {
      if (!unique[current[propertyName]]) {
        unique[current[propertyName]] = current; // Add unique messages to the unique object
      }
      return unique;
    }, {}),
  );
}

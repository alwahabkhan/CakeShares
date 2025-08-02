import { setSeenMessage } from './socketConnection'; // Importing the setSeenMessage function for updating message status

// Function to update direct chat history if the conversation is active
export const updateDirectChatHistoryIfActive = data => {
  const { participants, message, conversationId, user, userInfo, setChatMessages } = data;

  const loggedInUser = user; // Storing the logged-in user's data
  const receiverId = userInfo?._id; // Storing the receiver's ID from userInfo
  const usersInConversation = [receiverId, loggedInUser._id]; // Creating an array of users involved in the conversation

  // If there are participants in the conversation, check if the conversation is active
  if (participants) {
    updateDirectChatHistoryIfSameConversationActive({
      participants,
      usersInConversation,
      message,
      conversationId,
      loggedInUser,
      setChatMessages,
    });
  } else {
    // Log an error if there are no participants
    console.error('error is in updateDirectChatHistoryIfActive');
  }
};

// Function to update the direct chat history if the conversation is the same
const updateDirectChatHistoryIfSameConversationActive = ({
  participants,
  usersInConversation,
  message,
  conversationId,
  loggedInUser,
  setChatMessages,
}) => {
  // If participants or usersInConversation are not arrays, log an error
  if (!Array.isArray(participants) || !Array.isArray(usersInConversation)) {
    console.error('Participants or Users in Conversation is not an array');
  }

  // Check if all participants in the conversation are part of the users in the conversation
  const allParticipantsIncluded = participants.every(participantId => usersInConversation.includes(participantId));

  // If not all participants are included, exit the function
  if (!allParticipantsIncluded) return;

  // If the logged-in user is the receiver of the message, mark the message as seen
  if (loggedInUser?._id === message?.receiver?._id) {
    setSeenMessage({
      conversationId,
      user: loggedInUser?._id,
      message,
      type: 'user', // Set type as 'user' for seen message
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

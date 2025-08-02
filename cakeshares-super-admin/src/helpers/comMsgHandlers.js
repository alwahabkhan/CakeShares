import { setComSeenMsg } from './socketConnection';

// Updates the chat messages if the current conversation is active
export const updateChatIfActive = data => {
  const { participants, message, conversationId, user, setChatMessages } = data;

  const loggedInUser = user;
  const usersInConversation = [...participants, loggedInUser._id]; // Add logged-in user to the participants

  if (participants) {
    // Check and update chat history if the same conversation is active
    updateChatHistoryIfSameConversationActive({
      participants,
      usersInConversation,
      message,
      conversationId,
      loggedInUser,
      setChatMessages,
    });
  } else {
    // Error handling if participants is not defined
    console.error('error is in updateDirectChatHistoryIfActive');
  }
};

// Helper function to check if the current chat is active and update the message list
const updateChatHistoryIfSameConversationActive = ({
  participants,
  usersInConversation,
  message,
  conversationId,
  loggedInUser,
  setChatMessages,
}) => {
  // Validate that both participants and usersInConversation are arrays
  if (!Array.isArray(participants) || !Array.isArray(usersInConversation)) {
    console.error('Participants or Users in Conversation is not an array');
  }

  // Check if all participants are included in the usersInConversation list
  const allParticipantsIncluded = participants.every(participantId => usersInConversation.includes(participantId));

  if (!allParticipantsIncluded) return;

  // If the message is not sent by the logged-in user, mark it as seen
  if (loggedInUser?._id !== message?.author?._id) {
    setComSeenMsg({
      conversationId,
      user: loggedInUser?._id,
      messageId: message?._id,
      type: 'admin',
    });
  }

  // Update the chat messages and remove duplicates
  setChatMessages(prev => {
    return removeDuplicates([...prev, message], '_id');
  });
};

// Helper function to remove duplicate objects from an array based on a given property
function removeDuplicates(array, propertyName) {
  return Object.values(
    array.reduce(function (unique, current) {
      if (!unique[current[propertyName]]) {
        unique[current[propertyName]] = current;
      }
      return unique;
    }, {}),
  );
}

// Updates the conversation list with the latest message and unread count
export const updateCurrentComConversations = data => {
  const { conversationId, message, setConversations, type } = data;

  // Only update if the message type matches
  if (type === message?.type) {
    setConversations(prev => {
      const con = prev?.find(_ => _?._id === conversationId); // Find existing conversation
      let existingCons = [...prev]; // Create a copy of the previous conversations

      if (con) {
        const conversationIndex = existingCons?.findIndex(item => item?._id === conversationId);

        if (conversationIndex > -1) {
          // Remove the old conversation and add it at the top with updated info
          existingCons.splice(conversationIndex, 1);
          const { unreadCount, lastMessage, ...rest } = con;
          existingCons.unshift({ ...rest, unreadCount: unreadCount + 1, lastMessage: message });
        }
      }

      if (!con) {
        // Add new conversation if it doesn't exist
        existingCons.unshift({
          _id: conversationId,
          participants: [{ ...message?.author }, ...message?.receivers],
          lastMessage: message,
          unreadCount: 1,
          updated_at: message?.created_at,
        });
      }

      return existingCons;
    });
  }
};

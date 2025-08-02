import { setComSeenMsg } from './socketConnection';
import { removeDuplicates } from './common';

// Function to update the chat messages in real-time if the conversation is active
export const updateChatIfActive = data => {
  const { participants, message, conversationId, user, setChatMessages } = data;

  const loggedInUser = user;
  const usersInConversation = [...participants, loggedInUser._id]; // Combine existing participants with logged-in user

  if (participants) {
    // Proceed only if there are participants in the conversation
    updateChatHistoryIfSameConversationActive({
      participants,
      usersInConversation,
      message,
      conversationId,
      loggedInUser,
      setChatMessages,
    });
  } else {
    // Log an error if participants are missing
    console.error('error is in updateDirectChatHistoryIfActive');
  }
};

// Helper function to update chat history if the current conversation is the same as the active one
const updateChatHistoryIfSameConversationActive = ({
  participants,
  usersInConversation,
  message,
  conversationId,
  loggedInUser,
  setChatMessages,
}) => {
  // Check if participants and usersInConversation are arrays
  if (!Array.isArray(participants) || !Array.isArray(usersInConversation)) {
    console.error('Participants or Users in Conversation is not an array');
  }

  // Check if all participant IDs are included in usersInConversation
  const allParticipantsIncluded = participants.every(participantId => usersInConversation.includes(participantId));

  if (!allParticipantsIncluded) return; // Exit if participants mismatch

  // Mark message as seen if the current user is not the author of the message
  if (loggedInUser?._id !== message?.author?._id) {
    setComSeenMsg({
      conversationId,
      user: loggedInUser?._id,
      messageId: message?._id,
      type: 'user',
    });
  }

  // Update chat messages using the previous state, ensuring no duplicate messages
  setChatMessages(prev => {
    return removeDuplicates([...prev, message], '_id');
  });
};

// Function to update the conversation list when a new message is received
export const updateCurrentComConversations = data => {
  const { conversationId, message, setConversations, type } = data;

  // Check if the message type matches the provided type
  if (type && type === message?.type) {
    setConversations(prev => {
      const con = prev?.find(_ => _?._id === conversationId); // Find conversation by ID
      let existingCons = [...prev];

      if (con) {
        // If the conversation exists, update its position and unread count
        const conversationIndex = existingCons?.findIndex(item => item?._id === conversationId);

        if (conversationIndex > -1) {
          existingCons.splice(conversationIndex, 1); // Remove the old version of the conversation
          const { unreadCount, lastMessage, ...rest } = con; // Exclude old lastMessage and unreadCount
          existingCons.unshift({ ...rest, unreadCount: unreadCount + 1, lastMessage: message }); // Add updated one at the top
        }
      }

      if (!con) {
        // If the conversation does not exist, add a new one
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

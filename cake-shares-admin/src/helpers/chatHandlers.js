import { setSeenMessage } from './socketConnection';
import { removeDuplicates } from './common';

// Function to update direct chat history if the chat is currently active
export const updateDirectChatHistoryIfActive = data => {
  const { participants, message, conversationId, user, receiverId, setChatMessages } = data;
  const loggedInUser = user; // Current logged-in user
  const usersInConversation = [receiverId, loggedInUser._id]; // Define the two users involved in the conversation

  if (participants) {
    // If participants are present, check and update the chat history
    updateDirectChatHistoryIfSameConversationActive({
      participants,
      usersInConversation,
      message,
      conversationId,
      loggedInUser,
      setChatMessages,
    });
  } else {
    console.error('error is in updateDirectChatHistoryIfActive'); // Log error if participants are missing
  }
};

// Helper function to check if the current active chat matches the participants and then update the messages
const updateDirectChatHistoryIfSameConversationActive = ({
  participants,
  usersInConversation,
  message,
  conversationId,
  loggedInUser,
  setChatMessages,
}) => {
  // Validate that participants and usersInConversation are arrays
  if (!Array.isArray(participants) || !Array.isArray(usersInConversation)) {
    console.error('Participants or Users in Conversation is not an array');
  }

  // Check if all participants are part of the current conversation
  const allParticipantsIncluded = participants.every(participantId => usersInConversation.includes(participantId));

  if (!allParticipantsIncluded) return;

  // If the logged-in user is the receiver of the message, mark the message as seen
  if (loggedInUser?._id === message?.receiver?._id) {
    setSeenMessage({
      conversationId,
      user: loggedInUser?._id,
      message,
      type: 'user',
    });
  }

  // Update chat messages and remove duplicates based on _id
  setChatMessages(prev => {
    return removeDuplicates([...prev, message], '_id');
  });
};

// Function to update the current conversation list with the latest message
export const updateCurrentConversations = data => {
  const { conversationId, message, setConversations, type } = data;

  // Only update if message type matches the expected type
  if (type === message?.type) {
    setConversations(prev => {
      const con = prev?.find(_ => _?._id === conversationId); // Find existing conversation
      let existingCons = [...prev]; // Copy previous conversations

      if (con) {
        // If the conversation exists, update unread count and last message
        const conversationIndex = existingCons?.findIndex(item => item?._id === conversationId);

        if (conversationIndex > -1) {
          existingCons.splice(conversationIndex, 1); // Remove the old conversation
          const { unreadCount, lastMessage, ...rest } = con;
          // Add the updated conversation at the start
          existingCons.unshift({ ...rest, unreadCount: unreadCount + 1, lastMessage: message });
        }
      }

      if (!con) {
        // If conversation doesn't exist, create a new one with necessary details
        existingCons.unshift({
          _id: conversationId,
          participants: [{ ...message.author }, { ...message.receiver }],
          lastMessage: message,
          unreadCount: 1,
          updated_at: message?.created_at,
        });
      }

      return existingCons; // Return the updated conversations array
    });
  }
};

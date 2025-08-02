const { NOTIFICATION, CONVERSATION, MESSAGE, USER } = global;
const { pagination, filterParticipants, filterProducts } = require('../helper');
const { getSocketServerInstance } = require('../helper/socketHandlers/socketStore');
const mongoose = require('mongoose');

// Create a notification
exports.createNotification = async (req, res) => {
  const { recipientId, recipientType, actionType, message } = req.body;

  // Check if all required fields are provided in the request body
  if (!recipientId && !recipientType && !actionType && !message) {
    return res.status(400).json({ success: false, message: 'Payload Error' });
  }

  // Create a new notification in the database
  await NOTIFICATION.create({ recipientId, recipientType, actionType, message });

  // Respond with success message
  return res.status(200).json({ success: true, message: 'Notification Created' });
};

// Get all notifications for the user
exports.getAllNotifications = async (req, res) => {
  const { page = 1, itemsPerPage = 20 } = req.query;

  const recipientId = req.owner._id;

  // Check if recipientId exists
  if (!recipientId) {
    return res.status(400).json({ success: false, message: 'Payload Error' });
  }

  // Get total count of notifications for the recipient
  const totalItems = await NOTIFICATION.countDocuments({ recipientId });
  
  // Fetch notifications sorted by created_at in descending order
  const notifications = await NOTIFICATION.find({ recipientId }).sort({ created_at: -1 });

  // Paginate the notifications
  const record = pagination(notifications, page, totalItems, itemsPerPage);

  // Respond with notifications and pagination data
  return res.status(200).json({ success: true, message: 'Notifications', data: { ...record } });
};

// Mark all notifications as read
exports.readAllNotification = async (req, res) => {
  const recipientId = req.owner._id;

  // Check if recipientId exists
  if (!recipientId) {
    return res.status(400).json({ success: false, message: 'Payload Error' });
  }

  // Update all notifications for the recipient to 'read'
  await NOTIFICATION.updateMany({ recipientId }, { $set: { isRead: true } });

  // Respond with success message
  return res.status(200).json({ success: true, message: 'Notifications' });
};

// Send a socket notification to the client
exports.sendSocketNotification = async (req, res) => {
  const io = getSocketServerInstance();

  // Emit the notification event to the clients via socket
  io.emit(req.body.event, req.body.data);

  // Respond with success message
  return res.status(200).json({ success: true, message: 'Notification Send' });
};

// Get all conversations based on filters and pagination
exports.getAllConversations = async (req, res) => {
  let { page = 1, itemsPerPage = 10, type, searchText } = req.query;
  const { _id } = req.owner;
  page = parseInt(page);
  itemsPerPage = parseInt(itemsPerPage);

  // Set message type based on the type parameter
  const msgType = type === 'PERSONAL_CHAT' ? 'DIRECT_MESSAGE' : type === 'COM_CHAT' ? 'COM_CHAT_MESSAGE' : type === 'STAKE_CHAT' ? 'STAKE_CHAT_MESSAGE' : '';

  // Build the initial query based on participants and conversation type
  const query = {
    $and: [
      {
        participants: {
          $elemMatch: { _id: new mongoose.Types.ObjectId(_id) },
        },
        type,
      },
    ],
  };

  // If searchText is provided, search participants and products
  searchText = searchText && searchText !== 'undefined' && searchText !== 'null' ? searchText : '';
  let searchedParticipants = [],
    searchedProducts = [];

  if (searchText) {
    // Filter participants and products based on searchText
    searchedParticipants = await filterParticipants(searchText);
    searchedProducts = await filterProducts(searchText);

    // If participants or products are found, modify the query to filter conversations based on search results
    if (searchedParticipants.length > 0 || searchedProducts?.length > 0) {
      query.$and.push({
        $or: [
          {
            participants: {
              $elemMatch: { _id: { $in: searchedParticipants } },
            },
          },
          {
            channelName: {
              $regex: new RegExp(searchedProducts.join('|'), 'i'),
            },
          },
        ],
      });
    } else {
      // If no results found, add a condition to return no conversations
      query.$and.push({ _id: { $eq: null } });
    }
  }

  const result = await CONVERSATION.aggregate([
    {
      $match: query,
    },
    // look for participants in the user collection
    {
      $lookup: {
        from: 'user',
        let: { participants: '$participants' },
        pipeline: [
          {
            $match: {
              $expr: { $in: ['$_id', '$$participants._id'] },
            },
          },
          {
            $project: {
              fullName: 1,
              profilePicture: 1,
              _id: 1,
              username: 1,
              email: 1,
              type: 1,
            },
          },
        ],
        as: 'userParticipants',
      },
    },
    // look for participants in the admin collection
    {
      $lookup: {
        from: 'admin',
        let: { participants: '$participants' },
        pipeline: [
          {
            $match: {
              $expr: { $in: ['$_id', '$$participants._id'] },
            },
          },
          {
            $project: {
              fullName: 1,
              profilePicture: 1,
              _id: 1,
              email: 1,
              type: 1,
            },
          },
        ],
        as: 'adminParticipants',
      },
    },
    {
      $addFields: {
        participants: { $concatArrays: ['$userParticipants', '$adminParticipants'] },
      },
    },
    // Lookup last message for each conversation
    {
      $lookup: {
        from: 'message',
        let: { conversationId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [{ $eq: ['$conversationId', '$$conversationId'] }, { $eq: ['$type', msgType] }],
              },
            },
          },
          { $sort: { created_at: -1 } },
          { $limit: 1 },
        ],
        as: 'lastMessage',
      },
    },
    {
      $addFields: {
        lastMessage: { $arrayElemAt: ['$lastMessage', 0] },
      },
    },
    // Lookup unread messages for each conversation
    {
      $lookup: {
        from: 'message',
        let: { conversationId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$conversationId', '$$conversationId'] },
                  { $not: { $in: [new mongoose.Types.ObjectId(_id), '$readBy._id'] } },
                  { $eq: ['$type', msgType] },
                  type === 'PERSONAL_CHAT' ? { $eq: ['$receiver._id', new mongoose.Types.ObjectId(_id)] } : { $in: [new mongoose.Types.ObjectId(_id), '$receivers._id'] },
                ],
              },
            },
          },
          {
            $count: 'unreadCount',
          },
        ],
        as: 'unreadMessages',
      },
    },
    // Add unreadCount field to each conversation
    {
      $addFields: {
        unreadCount: {
          $ifNull: [{ $arrayElemAt: ['$unreadMessages.unreadCount', 0] }, 0],
        },
      },
    },
    // Project only the required fields
    {
      $project: {
        _id: 1,
        participants: 1,
        initBy: 1,
        created_at: 1,
        updated_at: 1,
        unreadCount: 1,
        lastMessage: 1,
        productName: 1,
        __v: 1,
      },
    },
    // Sort conversations in descending order based on updated_at field
    { $sort: { updated_at: -1 } },
    // Pagination
    {
      $facet: {
        conversations: [{ $skip: (page - 1) * itemsPerPage }, { $limit: itemsPerPage }],
      },
    },
  ]);

 // Getting conversations of the logged-in user
const conversations = result[0]?.conversations;

// Counting the total number of conversations
const totalItems = await CONVERSATION.countDocuments({
  'participants._id': {
    $in: [_id],
  },
  type,
});

// Returning paginated conversations
return res.status(200).json(pagination(conversations, page, totalItems, itemsPerPage));
};

// Controller to get unread messages count
exports.getUnreadMessagesCount = async (req, res) => {
  const { _id } = req.owner; // User ID

  // Aggregating unread message count for each conversation type
  const result = await CONVERSATION.aggregate([
    {
      $match: {
        participants: {
          $elemMatch: { _id: new mongoose.Types.ObjectId(_id) }, // Match user in participants
        },
      },
    },
    {
      $lookup: {
        from: 'message',
        let: { conversationId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$conversationId', '$$conversationId'] }, // Match conversationId
                  { $not: { $in: [new mongoose.Types.ObjectId(_id), '$readBy._id'] } }, // Unread messages
                  {
                    $or: [
                      { $eq: ['$type', 'DIRECT_MESSAGE'] }, 
                      { $eq: ['$type', 'COM_CHAT_MESSAGE'] },
                      { $eq: ['$type', 'STAKE_CHAT_MESSAGE'] }
                    ],
                  },
                  {
                    $or: [
                      { $and: [{ $eq: ['$type', 'DIRECT_MESSAGE'] }, { $eq: ['$receiver._id', new mongoose.Types.ObjectId(_id)] }] },
                      { $and: [{ $ne: ['$type', 'DIRECT_MESSAGE'] }, { $in: [new mongoose.Types.ObjectId(_id), '$receivers._id'] }] }
                    ],
                  },
                ],
              },
            },
          },
          {
            $count: 'unreadCount', // Count unread messages
          },
        ],
        as: 'unreadMessages', // Add unread messages to the result
      },
    },
    {
      $addFields: {
        hasUnreadMessages: {
          $gt: [{ $arrayElemAt: ['$unreadMessages.unreadCount', 0] }, 0], // Check if there are unread messages
        },
      },
    },
    {
      $project: {
        _id: 0,
        conversationType: '$type',
        hasUnreadMessages: 1,
      },
    },
    {
      $group: {
        _id: '$conversationType',
        hasUnreadMessages: { $max: '$hasUnreadMessages' }, // Group by conversation type and get the unread status
      },
    },
  ]);

  // Initialize response for all conversation types
  const response = {
    COM_CHAT: false,
    STAKE_CHAT: false,
    PERSONAL_CHAT: false,
  };

  // Populate the response with actual unread message data
  result.forEach(({ _id: conversationType, hasUnreadMessages }) => {
    if (response.hasOwnProperty(conversationType)) {
      response[conversationType] = hasUnreadMessages;
    }
  });

  // Return the unread message status for each conversation type
  return res.status(200).json(response);
};

// Get direct chat messages for a particular conversation
exports.getConversationMessages = async (req, res) => {
  let { page = 1, itemsPerPage = 10 } = req.query;
  let { author, receiver, conversationId } = req.query;
  const { _id } = req.owner;
  page = parseInt(page);
  itemsPerPage = parseInt(itemsPerPage);

  // Check if any of the required ids are provided
  if (!author && !receiver && !conversationId) {
    throw {
      code: 404,
      success: false,
      message: 'none of the ids are given', // Error if no ids are given
    };
  }

  // If conversationId is not provided, find or create one
  if (!conversationId) {
    conversationId = await CONVERSATION.findOne({
      participants: {
        $all: [
          { _id: author, model_type: 'user' },
          { _id: receiver, model_type: 'user' },
        ],
      },
      type: 'PERSONAL_CHAT', // Check for personal chat type
    });

    conversationId = conversationId?._id?.toString();
  }

  // Mark messages as read by the user
  await MESSAGE.updateMany(
    { conversationId, 'receiver._id': _id.toString(), type: 'DIRECT_MESSAGE', 'readBy._id': { $nin: [_id] } },
    {
      $push: { readBy: { _id, model_type: 'user' } }, // Mark as read by the user
    },
  );

  // Fetch messages for the conversation
  let messages = await MESSAGE.find({ conversationId, type: 'DIRECT_MESSAGE' })
    .populate({
      path: 'author._id',
      select: 'username email fullName profilePicture',
    })
    .populate({
      path: 'receiver',
      select: 'username email fullName profilePicture',
    })
    .sort([['created_at', -1]]) // Sort messages by creation date
    .skip((page - 1) * itemsPerPage) // Pagination: Skip messages based on the page
    .limit(itemsPerPage) // Limit number of messages per page
    .lean();

  const totalItems = await MESSAGE.countDocuments({ conversationId, type: 'DIRECT_MESSAGE' });

  if (messages?.length > 0) {
    // Map messages to replace author and receiver ids with user objects
    messages = messages.map(({ author, receiver, ...rest }) => {
      return { ...rest, author: author._id, receiver: receiver._id };
    });
    messages = messages?.reverse(); // Reverse messages to show the latest first
  }

  // Return paginated messages
  return res.status(200).json(pagination(messages, page, totalItems, itemsPerPage));
};

// Get community chat messages
exports.getCommunityConversationMessages = async (req, res) => {
  let { page = 1, itemsPerPage = 10, conversationId, channelName, type } = req.query;

  const { _id } = req.owner;
  const { isAdmin, isUser } = req;

  page = parseInt(page);
  itemsPerPage = parseInt(itemsPerPage);

  // Set conversation type based on the 'type' query parameter
  const conType = type === 'community' ? 'COM_CHAT' : 'STAKE_CHAT';
  const msgType = `${type === 'community' ? 'COM' : 'STAKE'}_CHAT_MESSAGE`;

  // If conversationId is not provided, find it by channelName
  if (!conversationId) {
    conversationId = await CONVERSATION.findOne({
      channelName,
      type: conType,
    });

    conversationId = conversationId?._id?.toString();
  }

  // Mark community chat messages as read by the user
  await MESSAGE.updateMany(
    { conversationId, 'receivers._id': { $in: [_id] }, type: msgType, 'readBy._id': { $nin: [_id] } },
    {
      $push: { readBy: { _id, model_type: isAdmin ? 'admin' : isUser ? 'user' : '' } }, // Mark as read by user or admin
    },
  );

  // Fetch community chat messages
  let messages = await MESSAGE.find({ conversationId, type: msgType })
    .populate({
      path: 'author._id',
      select: 'username email fullName profilePicture type',
    })
    .populate({
      path: 'receivers._id',
      select: 'username email fullName profilePicture type',
    })
    .populate({
      path: 'pool.options.users._id',
      select: 'username email fullName profilePicture type',
    })
    .populate({
      path: 'conversationId',
      model: CONVERSATION,
      select: 'channelName',
    })
    .sort([['created_at', -1]]) // Sort messages by creation date
    .skip((page - 1) * itemsPerPage) // Pagination: Skip messages based on the page
    .limit(itemsPerPage) // Limit number of messages per page
    .lean();

  const totalItems = await MESSAGE.countDocuments({ conversationId, type: msgType });

  if (messages?.length > 0) {
    // Map messages to replace author and receivers ids with user objects
    messages = messages.map(({ author, receivers, ...rest }) => {
      return { ...rest, author: author._id, receivers: receivers?.map(_ => _._id) };
    });
    messages = messages?.reverse(); // Reverse messages to show the latest first
  }

  // Return paginated community messages
  return res.status(200).json(pagination(messages, page, totalItems, itemsPerPage));
};

// Get reactions for a specific message
exports.getMessageReactions = async (req, res) => {
  const { messageId } = req.query;

  // Fetch message reactions and populate user data
  let reactionData = await MESSAGE.findById(messageId).populate({
    path: 'reactions.senderId._id',
    select: 'username email fullName profilePicture type -_id',
  });

  // Return reaction data
  return res.status(200).json({ reactionData: reactionData?.reactions });
};

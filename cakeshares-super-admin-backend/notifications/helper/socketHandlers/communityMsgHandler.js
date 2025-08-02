const { CONVERSATION, MESSAGE, ADMIN, ROLE } = global; // Importing global models
const serverStore = require('./socketStore'); // Importing server store for socket connections
const { removeSpaces } = require('../index'); // Importing utility function to remove spaces
const notificationHandler = require('./notificationHandler'); // Importing notification handler

// Function to get the administrators with 'SUPER_ADMIN' role
const getAdmins = async () => {
  // Finding the role ID for 'SUPER_ADMIN'
  const role_id = await ROLE.findOne({ type: 'SUPER_ADMIN' }).select('_id');

  // Finding admins who have the 'SUPER_ADMIN' role
  let admins = await ADMIN.find({ roles: { $in: [role_id._id] } }).select('_id');
  
  // Mapping the admin data to the required format
  admins = admins.map(_ => ({ _id: _?._id?.toString(), model_type: 'admin' }));

  return admins; // Returning the list of admins
};

// Function to update the message history in a conversation
exports.updateComMsgHistory = async (data, socket, inGroupsChat) => {
  const { productName, productId, author, content, productOwnerId, conversationId, pool, type, user_type } = data;
  let conversation;
  const io = serverStore.getSocketServerInstance(); // Getting the socket server instance

  // If conversationId is provided, find the conversation
  if (conversationId && conversationId !== '') {
    conversation = await CONVERSATION.findById(conversationId);
  }

  // If no conversationId is provided, create a new conversation based on product name and ID
  if (!conversationId) {
    const channelName = `${type === 'community' ? 'com' : 'stake'}_${removeSpaces(productName)}_${productId}`;
    conversation = await CONVERSATION.findOne({ channelName, type: type === 'community' ? 'COM_CHAT' : 'STAKE_CHAT' });

    // Join the socket room for this conversation channel
    socket.join(channelName);

    // If the conversation does not exist, create a new one
    if (!conversation) {
      const admins = await getAdmins();
      conversation = await CONVERSATION.create({
        channelName,
        type: type === 'community' ? 'COM_CHAT' : 'STAKE_CHAT',
        participants: [{ _id: productOwnerId, model_type: 'user' }, { _id: author, model_type: 'user' }, ...admins],
        initBy: { _id: author, model_type: 'user' },
        productName,
      });

      // Notify all participants by emitting a 'join-channel-room' event
      [productOwnerId, ...admins.map(_ => _._id)].forEach(member => {
        const activeConnections = serverStore.getActiveConnections(member);

        activeConnections?.forEach(socketId => {
          io.to(socketId).emit('join-channel-room', { room_id: channelName });
        });
      });
    }

    // If the author is not already in the participants list, add them
    if (!conversation?.participants?.find(_ => _?._id?.toString() === author?.toString())) {
      conversation?.participants?.push({ _id: author, model_type: user_type });
    }
  }

  // Constructing the message object with relevant details
  const msg = {
    author: { _id: author, model_type: user_type },
    type: `${type === 'community' ? 'COM' : 'STAKE'}_CHAT_MESSAGE`,
    receivers: conversation?.participants?.filter(_ => _?._id?.toString() !== author?.toString()),
    conversationId: conversation?._id,
  };

  // If there is content in the message, add it
  if (content && content !== '') {
    msg.content = content;
  }

  // If there is a pool, include it in the message object
  if (pool && pool?.question && pool?.options?.length > 0) {
    msg.pool = pool;
    msg.isPool = true;
  }

  // Create the message in the database
  const message = await MESSAGE.create(msg);

  // Add the message ID to the conversation's messages array
  conversation.messages.push(message?._id);
  await conversation.save();

  // Populating the message with author and receiver details
  const currentMessage = await MESSAGE.findById(message?._id).populate({ path: 'author._id', select: 'username fullName profilePicture type' }).populate({ path: 'receivers._id', select: 'username fullName profilePicture type' }).lean();

  // Modify the author and receivers to only include their IDs
  currentMessage.author = currentMessage.author._id;
  currentMessage.receivers = currentMessage.receivers.map(_ => _._id);

  let receivers = currentMessage.receivers;
  // Sending notifications to receivers
  await notificationHandler(conversation, '', '', inGroupsChat, data, receivers);

  // Emit the message history update to the channel
  io.to(conversation?.channelName).emit('com-message-history', { channelName: conversation?.channelName, message: currentMessage, participants: conversation?.participants?.map(_ => _._id), conversationId: conversation?._id });
};

// Function to send the seen receipt for a message
const sendSeenReceipt = async data => {
  const { messageId } = data;

  // Fetching the message along with author, receivers, and conversation details
  const currentMessage = await MESSAGE.findById(messageId)
    .populate({
      path: 'author._id',
    })
    .populate({
      path: 'receivers._id',
    })
    .populate({
      path: 'conversationId',
      model: CONVERSATION,
      select: 'channelName',
    })
    .lean();

  currentMessage.author = currentMessage.author._id;
  currentMessage.receivers = currentMessage.receivers.map(_ => _._id);

  const io = serverStore.getSocketServerInstance();

  // Emit the 'seen-message-response' event to the conversation channel
  io.to(currentMessage?.conversationId?.channelName).emit('seen-message-response', currentMessage);
};

// Function to mark a message as seen
exports.updateComSeenMsg = async data => {
  const { conversationId, user, messageId, type } = data;

  // Update the message's readBy field to include the user
  await MESSAGE.findOneAndUpdate(
    { _id: messageId?.toString(), conversationId: conversationId?.toString(), 'readBy._id': { $nin: [user] } },
    {
      $push: { readBy: { _id: user, model_type: type } },
    },
  );

  // Call the function to send the seen receipt
  await sendSeenReceipt(data);
};

// Function to handle casting a vote in a pool
exports.castPoolVote = async data => {
  const { option_id, msg_id, user_id, checked, allow_multiple, type, isAnonymous } = data;

  // Determine the action (add or remove) based on the checked state
  const action = checked ? '$addToSet' : '$pull';

  // If multiple votes are not allowed, remove the user from all other options
  if (!allow_multiple) {
    await MESSAGE.findByIdAndUpdate(msg_id, { $pull: { 'pool.options.$[].users': { _id: user_id } } });
  }

  // Update the pool options with the user's vote
  await MESSAGE.findOneAndUpdate({ _id: msg_id, 'pool.options._id': option_id }, { [action]: { 'pool.options.$.users': { _id: user_id, model_type: type, isAnonymous } } });

  // Fetch the updated message with pool options and conversation details
  const currentMessage = await MESSAGE.findById(msg_id)
    .select({ pool: 1 })
    .populate({
      path: 'conversationId',
      model: CONVERSATION,
      select: 'channelName',
    })
    .populate({
      path: 'pool.options.users._id',
      select: 'username email fullName profilePicture type',
    })
    .lean();

  const io = serverStore.getSocketServerInstance();

  // Emit the updated pool response to the conversation channel
  io.to(currentMessage?.conversationId?.channelName).emit('pool-response', currentMessage);
};

// Function to clear votes for a pool option
exports.clearPoolVotes = async data => {
  const { msg_id, user_id } = data;

  // Remove the user's vote from all pool options
  await MESSAGE.findByIdAndUpdate(msg_id, { $pull: { 'pool.options.$[].users': { _id: user_id } } });

  // Fetch the updated message with pool options and conversation details
  const currentMessage = await MESSAGE.findById(msg_id)
    .select({ pool: 1 })
    .populate({
      path: 'conversationId',
      model: CONVERSATION,
      select: 'channelName',
    })
    .lean();

  // Modify pool options to only include user IDs
  currentMessage.pool.options = currentMessage.pool.options.map(({ users, ...rest }) => {
    return { ...rest, users: users?.map(_ => _?._id) };
  });

  const io = serverStore.getSocketServerInstance();

  // Emit the updated pool response to the conversation channel
  io.to(currentMessage?.conversationId?.channelName).emit('pool-response', currentMessage);
};

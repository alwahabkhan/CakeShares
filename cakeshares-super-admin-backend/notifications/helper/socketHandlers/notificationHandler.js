const { createNotification, sendSocketNotification } = require('../index');  // Import necessary functions for creating notifications and sending socket notifications
const serverStore = require('./socketStore');  // Import server store to manage socket connections and active users

// Notification handler function that processes notifications for a conversation
const notificationHandler = async (conversation, receiverData, content, inGroupsChat, data, receivers) => {
    try {
        let filteredReceivers;  // Declare variable to store filtered receivers
        const io = serverStore.getSocketServerInstance();  // Get the instance of the socket server

        // Check if the data type is 'stake' or 'community'
        if (data.type === 'stake' || data.type === 'community') {
            // If the chat is not a group chat, send notifications to all receivers
            if (inGroupsChat.length === 0) {
                filteredReceivers = receivers;
            } else {
                // Otherwise, filter out receivers who are already in the group chat
                filteredReceivers = receivers?.filter(receiver => !inGroupsChat?.includes(receiver?._id.toString()));
            }

            // Iterate through each filtered receiver and create a notification
            for (const receiver of filteredReceivers) {
                console.log(`Creating notification for receiver: ${receiver.fullName}`, receiver.type);

                // Check if the receiver is active (currently connected)
                const isReceiverActive = serverStore.getActiveUsers(receiver._id.toString());

                let obj = {
                    recipientId: receiver._id,  // Set the receiver's ID
                    // recipientType: receiver.type === 'Buyer' ? 'buyer' : receiver.type === 'Seller' ? 'seller' : 'admin',  // Set the recipient's type
                    actionType: conversation.type,  // Set the type of conversation (Personal, Community, etc.)
                    title: getTitleForConversationType(conversation.type),  // Get the title based on the conversation type
                    message: [data?.pool ? `A Poll is Created in the Chat ${data?.productName} !` : `A Message is Created in the Chat ${data?.content} !`],  // Set the message content
                };

                // Create and emit the notification for the receiver
                await createAndEmitNotification(obj, isReceiverActive, receiver.type, io);
            }
        } else {
            // If the data type is not 'stake' or 'community', handle the notification for a single receiver
            const isReceiverActive = serverStore.getActiveUsers(receiverData._id.toString());  // Check if the receiver is active

            let obj = {
                recipientId: receiverData?._id.toString(),  // Set the receiver's ID
                recipientType: receiverData?.type === 'Seller' ? 'seller' : 'buyer',  // Set the recipient type based on their role
                actionType: conversation?.type,  // Set the action type (conversation type)
                title: getTitleForConversationType(conversation?.type),  // Set the conversation title
                // message: [content],  // Uncomment if message content is to be passed directly
                message: [`You have received a message in Private Chat ${receiverData?.type === 'Buyer' ? `from ${receiverData?.fullName || receiverData?.username}` : ''}. Content: ${content}`],  // Set custom message
            };

            // Create and emit the notification for the receiver
            await createAndEmitNotification(obj, isReceiverActive, receiverData.type, io);
        }
    } catch (error) {
        // Handle any errors during the notification handling process
        // console.error('Error in notificationHandler:', error);  // Uncomment to log errors
    }
};

// Helper function to get the title for the notification based on the conversation type
const getTitleForConversationType = type => {
    switch (type) {
        case 'PERSONAL_CHAT':
            return 'Personal message';  // Return title for personal chat
        case 'COM_CHAT':
            return 'Community message';  // Return title for community chat
        case 'STAKE_CHAT':
            return 'Investor message';  // Return title for investor chat
        default:
            return '';  // Return empty string for unknown types
    }
};

// Function to create and emit the notification
const createAndEmitNotification = async (obj, isReceiverActive, receiverType, io) => {
    try {
        // Create the notification using the createNotification function
        await createNotification([obj?.recipientId], obj, [], {
            [`${receiverType ? receiverType.toLowerCase() : 'admin'}Notification`]: true,  // Set notification type based on receiver type
        });

        // If the receiver is active, emit the notification to the appropriate socket channel
        if (isReceiverActive) {
            switch (receiverType) {
                case 'Buyer':
                    io.emit('buyerNotification');  // Emit notification for Buyer
                    break;
                case 'Seller':
                    io.emit('sellerNotification');  // Emit notification for Seller
                    break;
                default:
                    io.emit('adminNotification');  // Emit notification for Admin (default)
            }
        }
    } catch (error) {
        // Handle any errors during the notification creation or emission process
        console.error('Error creating or emitting notification:', error);
    }
};

module.exports = notificationHandler;  // Export the notification handler function for use in other parts of the application

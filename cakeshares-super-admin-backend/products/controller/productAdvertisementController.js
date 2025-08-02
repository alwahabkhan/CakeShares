// Import necessary helper function
const { createNotification } = require('../helper');

// Destructure the global models to use in the code
const { PRODUCT, WALLET, PRODUCT_ADVERTISEMENT, TRANSACTION } = global;

module.exports = {
  // Function to handle product advertisement
  advertiseProduct: async (req, res) => {
    const advertisementData = req.body; // Get the advertisement data from the request body
    const user = req.user; // Get the logged-in user information

    // Calculate the duration of the advertisement in days
    const advertisedDuration = (new Date(advertisementData?.endTime) - new Date(advertisementData?.startTime)) / (1000 * 60 * 60 * 24);

    // Extract relevant data from the advertisement
    const { product, userId, amount } = advertisementData;
    
    // Create a new product advertisement entry in the database
    await PRODUCT_ADVERTISEMENT.create(advertisementData);
    
    // Update the user's wallet by subtracting the advertisement amount
    const updatedWallet = await WALLET.findOneAndUpdate({ userId }, { $inc: { totalAmount: -amount } });
    
    // Create a transaction entry for the advertisement spend
    await TRANSACTION.create({ userId: userId, walletId: updatedWallet._id, amount, transactionType: 'spend', spendType: 'advertisement' });

    // Find the product that is being advertised
    const prod = await PRODUCT.findOne({ _id: product });

    // Prepare notification data to notify the user and admin
    const notificationData = {
      actionType: 'product_advertised',
      title: 'Product Advertised Successfully',
      message: [
        `Your product "${prod.productName}" has been successfully advertised for ${advertisedDuration} day(s).`, // Notification message for the user
        `The product "${prod.productName}" by "${user.fullName || user.username}" has been successfully advertised for ${advertisedDuration} day(s).` // Notification message for admin
      ],
    };

    // Send notification to the user and admin
    await createNotification([userId], notificationData, ['SUPER_ADMIN'], {
      sellerNotification: true, // Notify the seller
      adminNotification: true,  // Notify the admin
    });

    // Respond with success message
    return res.status(201).json({ success: true, message: 'Product Advertised Successfully!' });
  },
};

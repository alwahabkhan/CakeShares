const { createNotification, uploadImages } = require('../helper');

// Importing models from global scope
const { USER, WALLET, PRODUCT, INVESTMENT, TRANSACTION, REQUEST_PAYMENT } = global;

module.exports = {
  // Function to add balance to a user's wallet
  addBalance: async (req, res) => {
    const { userId, balanceAmount } = req.body;

    // Find user by ID
    const user = await USER.findOne({ _id: userId });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not Found!' });
    }

    const admin_permissions = req.admin.permissions;

    // Check if admin has permission to approve wallet top-up
    if (admin_permissions.includes('admin.approve_wallet')) {
      // Update wallet balance or create one if it doesn't exist
      const { _id } = await WALLET.findOneAndUpdate({ userId }, { $inc: { totalAmount: balanceAmount } }, { upsert: true, new: true });

      // Create transaction record
      await TRANSACTION.create({ userId: userId, walletId: _id, amount: balanceAmount, transactionType: 'top_up' });

      // Prepare notification for user
      const notificationData = {
        actionType: 'balance_added',
        title: 'Amount Added!',
        message: [`An amount of ${balanceAmount} has been added to your wallet!`],
      };

      // Send notification
      await createNotification([userId], notificationData, [], {
        [`${user.type}Notification`]: true,
      });

      return res.status(200).json({ code: 200, success: true, message: 'Balance Updated Successfully!' });
    } else {
      // If already pending request exists
      const request_payment = await REQUEST_PAYMENT.findOne({ userId, status: 'pending' });

      if (request_payment) {
        return res.status(200).json({ success: true, message: 'Already funds exists needs approval' });
      } else {
        let paymentProofDocument;

        // Upload document if provided
        if (req.file) {
          const currentTime = Date.now();
          const { locations } = await uploadImages(req.file, `requestPayment/${currentTime}`);
          paymentProofDocument = locations.paymentProofDocument[0];
        }

        // Create a payment request for admin approval
        await REQUEST_PAYMENT.create({ userId, adminId: req.admin._id, amount: balanceAmount, paymentProofDocument, type: 'add_to_wallet', status: 'pending' });
        return res.status(200).json({ success: true, message: 'Funds added needs approval before use' });
      }
    }
  },

  // Function to initiate investment
  initiateInvestment: async (req, res) => {
    const { userId, productId, boughtAmount, sellerId } = req.body;
    if (!userId || !productId || !boughtAmount) return res.status(404).json({ success: false, message: 'Invalid Data!' });

    const product = await PRODUCT.findOne({ _id: productId });

    // Check if product is open for new backers
    if (!(product?.currentBackers < product?.maximumBackers) && !product?.isInfiniteBackers) {
      return res.status(400).json({ success: false, message: 'Backers Limit Reached!' });
    }

    // Update product investment stats
    const updatedProduct = await PRODUCT.findOneAndUpdate(
      { _id: productId },
      {
        $inc: {
          currentBackers: 1,
          valueRaised: boughtAmount,
        },
      },
      { new: true },
    );

    // Deduct balance from buyer's wallet
    const { _id } = await WALLET.findOneAndUpdate({ userId }, { $inc: { totalAmount: -boughtAmount } }, { upsert: true, new: true });

    // Create investment record
    const invest = await INVESTMENT.create({ userId, product: productId, investmentAmount: boughtAmount });

    // Create transaction record
    await TRANSACTION.create({ userId: userId, walletId: _id, amount: boughtAmount, transactionType: 'spend', spendType: 'shares_purchase' });

    if (sellerId) {
      // Add funds to seller wallet
      const { _id } = await WALLET.findOneAndUpdate({ userId: sellerId }, { $inc: { totalAmount: boughtAmount } }, { upsert: true, new: true });
      await TRANSACTION.create({ userId: sellerId, walletId: _id, amount: boughtAmount, transactionType: 'earn' });
    }

    const buyer = await USER.findById(invest.userId).select(['username']);

    // Notify product owner and admins about new investment
    const notificationData = {
      actionType: 'product_bought',
      title: 'New Investment!',
      message: [`An investment of $${boughtAmount} has been made on your product "${product.productName}" by ${buyer?.fullName || buyer?.username}.`, `An investment of $${boughtAmount} has been made on the product "${product.productName}" by ${buyer?.fullName || buyer?.username}.`],
    };

    await createNotification([updatedProduct?.userId], notificationData, ['SUPER_ADMIN'], {
      sellerNotification: true,
      adminNotification: true,
    });

    // Notify seller if backers limit reached but value still remaining
    if (updatedProduct?.maximumBackers <= updatedProduct?.currentBackers && !updatedProduct?.isInfinitebackers && updatedProduct?.valueRaised < updatedProduct?.assetValue) {
      const notificationData = {
        actionType: 'product_backers_limit_reached_but_investment_remains',
        title: 'Product Approved!',
        message: [`Your product "${product.productName}" has reached its maximum number of backers, but there is still remaining investment value available.`],
      };

      await createNotification([updatedProduct?.userId], notificationData, [], {
        sellerNotification: true,
      });
    }

    return res.status(200).json({ success: true, message: 'Shares Bought Successfully!', raisedValue: updatedProduct?.valueRaised });
  },

  // Function to get wallet details based on user type
  getWalletDetails: async (req, res) => {
    try {
      const userId = req.user?._id;
      const userType = req.user?.type;

      if (userType === 'Seller') {
        // Aggregation for sellers based on their listed products
        const pipeline = [/* ... seller pipeline steps ... */];

        try {
          const result = await PRODUCT.aggregate(pipeline).exec();

          return res.status(200).json({
            success: true,
            message: 'Retrieved wallet details successfully',
            totalInvestmentAmount: result.length > 0 ? result[0].totalInvestmentAmount : 0,
            data: result.length > 0 ? result[0].investments : [],
          });
        } catch (error) {
          return res.status(500).json({
            success: false,
            message: 'Failed to Retrieve Products and Investment Types!',
            error: error.message,
          });
        }
      } else {
        // Aggregation for buyers based on their investments
        const pipeline = [/* ... buyer pipeline steps ... */];

        const result = await INVESTMENT.aggregate(pipeline).exec();

        return res.status(200).json({
          success: true,
          message: 'Retrieved wallet details successfully',
          totalInvestmentAmount: result.length > 0 ? result[0].totalInvestmentAmount : 0,
          data: result.length > 0 ? result[0].investments : [],
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve wallet details!',
        error: error.message,
      });
    }
  },

  // Function to approve/reject wallet payment request
  approveAddWalletPayment: async (req, res) => {
    const { userId, amount, status } = req.body;

    // Find user
    const user = await USER.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not Found!' });
    }

    const admin_permissions = req.admin.permissions;

    // Check admin permissions
    if (admin_permissions.includes('admin.approve_wallet')) {
      // Update the request payment status
      await REQUEST_PAYMENT.findOneAndUpdate({ userId, amount, status: 'pending' }, { status: status });

      if (status === 'approved') {
        // Add balance to wallet
        const { _id } = await WALLET.findOneAndUpdate({ userId }, { $inc: { totalAmount: amount } }, { upsert: true, new: true });

        // Create transaction
        await TRANSACTION.create({ userId: userId, walletId: _id, amount: amount, transactionType: 'top_up' });

        // Notify user
        const notificationData = {
          actionType: 'balance_added',
          title: 'Balance Updated!',
          message: [`An amount of $${amount} has been added to your wallet.`],
        };

        await createNotification([userId], notificationData, [], {
          [`${user.type}Notification`]: true,
        });

        return res.status(200).json({ code: 200, success: true, message: 'Balance approved and Updated Successfully!' });
      } else {
        return res.status(200).json({ code: 200, success: false, message: 'Balance approval rejected by you!' });
      }
    } else {
      return res.status(200).json({ code: 200, success: false, message: 'You do not have permissions to do this!' });
    }
  },
};

const { default: mongoose } = require('mongoose');
const { createNotification } = require('../helper');

const { USER, PRODUCT, WISHLIST } = global;

module.exports = {
    // Add product to user's wishlist
    addToWishlist: async (req, res) => {
        const { userId, productId } = req.body;

        // Check if user exists
        const user = await USER.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found!' });
        }

        // Check if product exists
        const product = await PRODUCT.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found!' });
        }

        // Check if product is already in wishlist
        const wishlistItem = await WISHLIST.findOne({ userId, productId });
        if (wishlistItem) {
            return res.status(400).json({ success: false, message: 'Product already in wishlist!' });
        }

        // Add to wishlist
        await WISHLIST.create({ userId, productId });

        // Prepare notification
        const notificationData = {
            actionType: 'wishlist_added',
            title: 'Added to Wishlist!',
            message: [`"${product.productName}" has been added to your wishlist.`],
        };

        // Send notification
        await createNotification([userId], notificationData, [], {
            [`${user.type}Notification`]: true,
        });

        return res.status(200).json({ success: true, message: 'Product added to wishlist!' });
    },

    // Remove product from user's wishlist
    removeFromWishlist: async (req, res) => {
        const { userId, productId } = req.body;

        // Remove wishlist item
        const wishlistItem = await WISHLIST.findOneAndDelete({ userId, productId });

        if (!wishlistItem) {
            return res.status(404).json({ success: false, message: 'Product not found in wishlist!' });
        }

        return res.status(200).json({ success: true, message: 'Product removed from wishlist!' });
    },

    // Get user's wishlist with product and investment type details
    getUserWishlist: async (req, res) => {
        const { userId } = req.params;

        // Validate user
        const user = await USER.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found!' });
        }

        // Fetch wishlist and populate related data
        const wishlist = await WISHLIST.find({ userId }).populate({
            path: 'productId',
            populate: { path: 'investmentType' } // Populate investmentType inside productId
        }).exec();

        return res.status(200).json({
            success: true,
            message: 'Wishlist retrieved successfully!',
            wishlist,
        });
    },

    // Check if a product is in the user's wishlist
    isInWishlist: async (req, res) => {
        const { productId, userId } = req.body;

        console.log("productId");

        // Validate request input
        if (!productId || !userId) {
            return res.status(200).json({ success: false, message: 'Item does not exists' });
        }

        console.log("!");

        // Check for existing wishlist item
        const foundItem = await WISHLIST.findOne({ $and: [{ userId: userId }, { productId }] });

        console.log("3");

        if (!foundItem) {
            console.log("4");
            return res.status(200).json({ success: false, message: 'Item does not exists' });
        }

        console.log("5");

        return res.status(200).json({
            success: true,
            message: 'Item Exists',
            foundItem,
        });
    },
};

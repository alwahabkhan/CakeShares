const express = require('express'); // Import express for routing
require('express-group-routes'); // Import express-group-routes for grouping routes
const multer = require('multer'); // Import multer for file upload handling
const rateLimit = require('express-rate-limit'); // Import rateLimit to limit requests to API

const router = express.Router(); // Create a new router instance
const { productController, investmentController, categoryController, productAdvertisementController, wishlistController } = require('../controller'); // Import controllers for different functionalities
const { window, max_limit } = require('../config'); // Import window and max_limit values from config
const { userAuth, adminAuth, mergeAuth, tryCatch, optionalAuth } = require('../middleware'); // Import middleware for authentication and error handling

// Set up rate limiter for API endpoints
const limiter = rateLimit({
  windowMs: window * 1000, // Set time window in milliseconds
  max: max_limit, // Set maximum number of requests per window
  message: `Too many requests to this end-point, please try again after ${window} seconds`, // Custom message when rate limit is exceeded
});

// Set up multer storage configuration for handling file uploads
const storage = multer.memoryStorage(); // Store file in memory
const upload = multer({ storage }); // Initialize multer with memory storage

// Group routes under '/v1'
router.group('/v1', router => {
  // Health check route to confirm service is running
  router.get('/health', (req, res) => {
    res.status(200).send('Product service is OK');
  });

  // Product routes
  router.get('/get-all-products-super', [adminAuth], tryCatch(productController.getAllProductsSuper)); // Get all products for admin
  router.post('/create-product', upload.any('images'), [mergeAuth], tryCatch(productController.createProduct)); // Create a product with image uploads
  router.get('/get-all-products', [userAuth], tryCatch(productController.getAllProducts)); // Get all products for regular users
  router.get('/get-ongoing-products', [userAuth], tryCatch(productController.getOngoingProducts)); // Get ongoing products for regular users
  router.put('/update-product/:id', upload.any('images'), [mergeAuth], tryCatch(productController.updateProduct)); // Update product with image uploads
  router.delete('/delete-product/:id', [mergeAuth], tryCatch(productController.deleteProduct)); // Delete a product
  router.put('/reject-product/:id', [mergeAuth], tryCatch(productController.rejectProduct)); // Reject a product
  router.get('/get-single-product/:id', tryCatch(productController.getSingleProduct)); // Get details of a single product
  router.get('/get-all-assets', [userAuth], tryCatch(productController.getAllAssets)); // Get all assets for user
  router.get('/search-products', tryCatch(productController.searchProducts)); // Search products by criteria
  router.post('/download-statement', [userAuth], tryCatch(productController.downloadStatement)); // Download product statement
  router.get('/best-selling-seller-product', [userAuth], tryCatch(productController.bestSellingSellerProducts)); // Get best-selling products for seller

  // Product edit request route (admin only)
  router.get('/product-details/:id', [limiter, adminAuth], tryCatch(productController.getProductFromEditRequest));

  // Category routes
  router.post('/create-category', upload.single('icon'), [adminAuth], tryCatch(categoryController.createCategory)); // Create a new category with an icon
  router.put('/update-category/:id', upload.single('icon'), [adminAuth], tryCatch(categoryController.updateCategory)); // Update an existing category
  router.get('/get-all-categories', tryCatch(categoryController.getAllCategories)); // Get all categories

  // Investment routes
  router.get('/get-all-investments-super', [adminAuth], tryCatch(investmentController.getAllInvestmentsSuper)); // Get all investments for admin
  router.get('/get-dashboard-cards', [adminAuth], tryCatch(investmentController.getDashboardCards)); // Get investment dashboard cards

  // Main site product routes
  router.get('/products', tryCatch(productController.getAllProductsForHomePage)); // Get all products for the homepage
  router.patch('/manage-product-edit/:id', [limiter, adminAuth], tryCatch(productController.manageProductEdit)); // Manage product edit (admin only)

  // Product advertisement route
  router.post('/advertise-product', [userAuth], tryCatch(productAdvertisementController.advertiseProduct)); // Advertise a product for a user

  // Wishlist routes
  router.post('/wishlist/add', [userAuth], tryCatch(wishlistController.addToWishlist)); // Add a product to the wishlist
  router.post('/wishlist/remove', [userAuth], tryCatch(wishlistController.removeFromWishlist)); // Remove a product from the wishlist
  router.get('/wishlist/:userId', [userAuth], tryCatch(wishlistController.getUserWishlist)); // Get all products in a user's wishlist
  router.post('/wishlist/isItemInWishlist', [userAuth], tryCatch(wishlistController.isInWishlist)); // Check if an item is in the wishlist
});

module.exports = router; // Export the router to be used in the main app

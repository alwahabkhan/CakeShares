// Import necessary modules
const express = require('express');
require('express-group-routes'); // Allows grouping of routes with common prefixes
const rateLimit = require('express-rate-limit'); // Middleware for rate limiting API requests
const router = express.Router();
const multer = require('multer'); // Middleware for handling file uploads

// Import controllers
const {
  userController,
  walletController,
  kycController,
  bankController
} = require('../controller/index');

// Import configuration values
const { window, max_limit } = require('../config');

// Import middleware
const { userAuth, adminAuth, tryCatch } = require('../middleware');

// Import transaction controller separately
const transactionController = require('../controller/transactionController');

// Set up rate limiter to protect against abuse
const limiter = rateLimit({
  windowMs: window * 1000, // Convert seconds to milliseconds
  max: max_limit, // Max requests allowed in time window
  message: `Too many requests to this end-point, please try again after ${window} seconds`
});

// Configure multer to store uploaded files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Group routes under "/v1"
router.group('/v1', router => {
  // Health check route
  router.get('/health', (req, res) => {
    res.status(200).send('User service is OK');
  });

  // User routes
  router.post('/registration', upload.single('profilePicture'), tryCatch(userController.registration));
  router.put('/update-user/:id', upload.single('profilePicture'), [adminAuth], tryCatch(userController.updateUser));
  router.patch('/update-password/:id', [userAuth], tryCatch(userController.updatePassword));
  router.post('/login', tryCatch(userController.login));
  router.post('/google-login', tryCatch(userController.googleLogin));
  router.delete('/logout', [userAuth], tryCatch(userController.logout));
  router.get('/me', [userAuth], tryCatch(userController.me));
  router.delete('/delete-inheritance/:id', [userAuth], tryCatch(userController.deleteInheritance));
  router.delete('/delete-user/:id', [adminAuth], tryCatch(userController.deleteUser));
  router.delete('/deactivate-user-accunt/:id', [userAuth], tryCatch(userController.deactivateUserAccount));
  router.post('/create-bank/:id', [userAuth], tryCatch(userController.createBank));

  // Admin: Get all users / specific user
  router.get('/get-all-users', [adminAuth], tryCatch(userController.getAllUsers));
  router.get('/get-single-user/:id', tryCatch(userController.getSingleUser));

  // Upload profile & banner image (chunked info)
  router.put(
    ['/update-chunk-info/:id?', '/update-chunk-info'],
    upload.fields([{ name: 'profilePicture' }, { name: 'bannerImage' }]),
    [userAuth],
    tryCatch(userController.updateChunkInfo)
  );

  // Update bank details
  router.put(['/update-bank-info/:id'], [userAuth], tryCatch(userController.updateBankDetails));

  // ================= WALLET ROUTES ================= //
  router.post('/add-balance', upload.single('paymentProofDocument'), [adminAuth], tryCatch(walletController.addBalance));
  router.post('/approve-balance', [adminAuth], tryCatch(walletController.approveAddWalletPayment));
  router.post('/initiate-investment', [userAuth], tryCatch(walletController.initiateInvestment));
  router.get('/get-all-transactions', [userAuth], tryCatch(transactionController.getTransactions));
  router.get('/get-wallet-details', [userAuth], tryCatch(walletController.getWalletDetails));

  // ================= KYC ROUTES ================= //
  router.post(
    '/request-kyc',
    upload.fields([
      { name: 'passportImageFront' },
      { name: 'passportImageBack' },
      { name: 'residenceProofImage' },
      { name: 'personalImage' },
      { name: 'companyDocumentImage' }
    ]),
    [userAuth],
    tryCatch(kycController.requestKyc)
  );

  router.post('/approve-kyc/:id', [adminAuth], tryCatch(kycController.approveKyc));
  router.post('/decline-kyc/:id', [adminAuth], tryCatch(kycController.declineKyc));
  router.get('/get-kyc-info/:id', [adminAuth], tryCatch(kycController.getKycInfo));
});

// Group payment-related routes under "/payment/v1"
router.group('/payment/v1', router => {
  // Stripe payment setup and actions
  router.get('/stripe-config', [userAuth], tryCatch(bankController.sendConfigToClient));
  router.post('/create-payment-intent', [userAuth], tryCatch(bankController.createPaymentIntent));
  router.post('/attach-card', [userAuth], tryCatch(bankController.addCardToCustomer));
  router.get('/list-cards', [userAuth], tryCatch(bankController.listCustomerCards));

  // Manual payout handling
  router.post('/request-payout', [userAuth], tryCatch(bankController.requestPayout));
  router.get('/get-all-payouts', [adminAuth], tryCatch(bankController.getAllPayoutRequests));
  router.patch('/handle-payout-request/:id', [adminAuth], tryCatch(bankController.handlePayoutRequest));
});

module.exports = router; // Export the router

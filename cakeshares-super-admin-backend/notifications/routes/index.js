// Importing required modules
const express = require('express');
require('express-group-routes'); // Enables grouping routes for versioning or logical grouping
const rateLimit = require('express-rate-limit'); // To limit repeated requests

// Initializing the express router
const router = express.Router();

// Importing controllers for notification and report handling
const { notificationController, reportController } = require('../controller');

// Importing rate limit configuration and middlewares
const { window, max_limit } = require('../config');
const { mergeAuth, userAuth, tryCatch, adminAuth } = require('../middleware');

// Defining rate limiter to prevent spamming a particular route
const limiter = rateLimit({
  windowMs: window * 1000, // Time window in milliseconds
  max: max_limit, // Maximum number of allowed requests
  message: `Too many requests to this end-point, please try again after ${window} seconds`, // Message to return when limit is reached
});

// Basic health check endpoint
router.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// Grouping routes under version /v1
router.group('/v1', router => {
  // Versioned health check endpoint
  router.get('/health', (req, res) => {
    res.status(200).send('Notification service is OK');
  });

  // Routes for notification features
  router.post('/notification', [mergeAuth], tryCatch(notificationController.createNotification));
  router.get('/read-all-notification', [mergeAuth], tryCatch(notificationController.readAllNotification));
  router.get('/notification', [mergeAuth], tryCatch(notificationController.getAllNotifications));
  router.post('/send-socket-notification', tryCatch(notificationController.sendSocketNotification));

  // Direct chat related routes
  router.get('/get-all-conversations', mergeAuth, tryCatch(notificationController.getAllConversations));
  router.get('/get-unread-count', mergeAuth, tryCatch(notificationController.getUnreadMessagesCount));
  router.get('/get-conversation-messages', [mergeAuth], tryCatch(notificationController.getConversationMessages));

  // Community chat related routes
  router.get('/get-com-conversation-messages', [mergeAuth], tryCatch(notificationController.getCommunityConversationMessages));
  router.get('/get-reaction-detail', [mergeAuth], tryCatch(notificationController.getMessageReactions));

  // Reporting messages and admin moderation routes
  router.post('/report-message', [mergeAuth], tryCatch(reportController.reportMessage));
  router.get('/get-all-report-messages', [adminAuth], tryCatch(reportController.getAllReportedMessages));
  router.get('/get-all-messages', [mergeAuth], tryCatch(reportController.getAllMessages));
  router.delete('/delete-message/:id', [mergeAuth], tryCatch(reportController.deleteMessage));
  router.put('/block-user/:id', [mergeAuth], tryCatch(reportController.blockUser));

  // Unblock request with rate limiting to prevent abuse
  router.post('/unblock-request', [limiter, mergeAuth], tryCatch(reportController.requestMessage));
});

// Exporting the router to be used in the main server file
module.exports = router;

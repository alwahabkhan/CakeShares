// Import required modules
const express = require('express');
require('express-group-routes'); // Enables group routing in Express
const rateLimit = require('express-rate-limit');
const router = express.Router();

// Import controllers
const { adminController, permissionController, roleController } = require('../controller');

// Import configuration variables
const { window, max_limit } = require('../config');

// Import middleware
const { isAdmin, tryCatch } = require('../middleware');

// Set up rate limiter middleware to limit repeated requests
const limiter = rateLimit({
  windowMs: window * 1000, // Time window in milliseconds
  max: max_limit, // Maximum number of requests allowed in the window
  message: `Too many requests to this end-point, please try again after ${window} seconds`,
});

// Multer setup for handling file uploads
const multer = require('multer');
const storage = multer.memoryStorage(); // Store files in memory
const upload = multer({ storage }); // Create multer instance with memory storage

// Group all routes under '/v1'
router.group('/v1', router => {

  // Health check route to verify service is running
  router.get('/health', (req, res) => {
    res.status(200).send('Admin service is OK');
  });

  // Admin authentication routes
  router.post('/login', tryCatch(adminController.login)); // Login route
  router.delete('/logout', [isAdmin], tryCatch(adminController.logout)); // Logout route (admin only)

  // Admin management routes
  router.post('/add-admin', upload.single('profilePicture'), [isAdmin], tryCatch(adminController.addAdmin)); // Add new admin
  router.put('/suspend-admin/:id', [isAdmin], tryCatch(adminController.suspendAdmin)); // Suspend admin
  router.delete('/delete-admin/:id', [isAdmin], tryCatch(adminController.deleteAdmin)); // Delete admin
  router.put('/update-admin/:id', upload.single('profilePicture'), [isAdmin], tryCatch(adminController.updateAdmin)); // Update admin profile
  router.put('/update-admin-banner/:id', upload.single('banner'), [isAdmin], tryCatch(adminController.updateAdminBanner)); // Update admin banner
  router.put('/update-admin-password/:id', [isAdmin], tryCatch(adminController.updateAdminPassword)); // Update admin password
  router.get('/get-all-admins', [isAdmin], tryCatch(adminController.getAllAdmins)); // Get all admins
  router.post('/force-logout-admin/:id', [isAdmin], tryCatch(adminController.forceLogoutAdmin)); // Force logout an admin
  router.get('/perms', [isAdmin], tryCatch(adminController.getMyPermissions)); // Get current admin's permissions

  // Permission management routes
  router.post('/create-permission', [isAdmin], tryCatch(permissionController.createPermission)); // Create new permission
  router.get('/get-all-permission', [isAdmin], tryCatch(permissionController.getAllPermissions)); // Get all permissions
  router.post('/restore-permissions', [isAdmin], tryCatch(permissionController.restorePermissions)); // Restore default permissions
  router.delete('/delete-permission/:id', [isAdmin], tryCatch(permissionController.deletePermission)); // Delete a permission
  router.put('/update-permission/:id', [isAdmin], tryCatch(permissionController.updatePermission)); // Update a permission

  // Role management routes
  router.post('/create-role', [isAdmin], tryCatch(roleController.createRole)); // Create new role
  router.get('/get-all-role', [isAdmin], tryCatch(roleController.getAllRoles)); // Get all roles
  router.put('/update-role/:id', [isAdmin], tryCatch(roleController.updateRole)); // Update a role
  router.delete('/delete-role/:id', [isAdmin], tryCatch(roleController.deleteRole)); // Delete a role
  router.post('/restore-role', [isAdmin], tryCatch(roleController.restoreRole)); // Restore roles
});

// Export the router
module.exports = router;

// Import required modules
const mongoose = require('mongoose');  // MongoDB ODM (Object Data Modeling)
const express = require('express');    // Express web framework
const cors = require('cors');          // Middleware for Cross-Origin Resource Sharing
const useragent = require('express-useragent'); // Middleware for detecting user agent info
const morgan = require('morgan');      // HTTP request logger middleware
require('./models');                   // Require the models for database schema definitions
const { mongo_string, port } = require('./config');  // MongoDB connection string and port from config
const { seedRoles } = require('./helper/seedFunction'); // Helper function to seed roles in the DB

// Set mongoose to use the global Promise library
mongoose.Promise = global.Promise;

// Connect to MongoDB
mongoose
  .connect(mongo_string)  // Connect using the MongoDB connection string from config
  .then(() => {
    console.log('MongoDB connected');  // Log success message on successful connection
    seedRoles();  // Seed roles in the database after connection
  })
  .catch(err => console.log(err));  // Log any connection errors

// Set custom process title for easy identification in task manager
// eslint-disable-next-line no-undef
process.title = 'CAKESHARES-ADMIN';  // Set process title to 'CAKESHARES-ADMIN'

// Initialize Express app
const app = express();

// Set app trust proxy setting for reverse proxies (e.g., for handling client IP in Heroku or other cloud platforms)
app.set('trust proxy', 1);

// Use middleware
app.use(cors());  // Enable CORS for all routes
app.use(express.json({ limit: '50mb' }));  // Parse JSON request bodies with a limit of 50MB
app.use(express.urlencoded({ limit: '50mb', extended: true }));  // Parse URL-encoded request bodies with a limit of 50MB
app.use(useragent.express());  // Parse the user-agent string to identify the client's device and browser
app.use(morgan('tiny'));  // Log HTTP requests in a concise format

// Define routes
app.use('/admins', require('./routes'));  // Mount routes from the 'routes' directory on '/admins' endpoint

// Handle 404 for undefined routes
app.use((req, res) => {
  res.status(404).send({ url: `${req.originalUrl} not found` });  // Return 404 for unmatched routes
});

// Start the server
app.listen(port, () => {
  console.log('--------------------------------------------------------------');
  console.log(`Server started on port ${port}`);  // Log success message on server start
  console.log('--------------------------------------------------------------');
});

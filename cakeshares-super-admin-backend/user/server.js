// Import required modules
const mongoose = require('mongoose'); // MongoDB ORM for managing database
const http = require('http'); // Node.js module to create HTTP server
const express = require('express'); // Web framework for building APIs
const cors = require('cors'); // Middleware to enable Cross-Origin requests
const useragent = require('express-useragent'); // Middleware to detect device/browser info
const morgan = require('morgan'); // Logger middleware for request logs

// Load models and configuration
require('./models'); // Loads all models (schemas) from models directory
const { mongo_string, port } = require('./config'); // Destructure MongoDB URL and port from config

// Connect to MongoDB
mongoose.Promise = global.Promise; // Set global promise library for Mongoose
mongoose
  .connect(mongo_string) // Connect to MongoDB using connection string
  .then(() => {
    console.log('MongoDB connected'); // Success message
  })
  .catch(err => console.log(err)); // Error handling

// Set process title for easier identification
// eslint-disable-next-line no-undef
process.title = 'CAKESHARES-USER';

// Create express app and HTTP server
const app = express();
const server = http.createServer(app);

// Trust first proxy (for handling IPs, HTTPS, etc. in production)
app.set('trust proxy', 1);

// Apply middlewares
app.use(cors()); // Enable CORS for all origins
app.use(express.json({ limit: '50mb' })); // Parse JSON bodies up to 50MB
app.use(express.urlencoded({ limit: '50mb', extended: true })); // Parse URL-encoded bodies
app.use(useragent.express()); // Attach user-agent info to request object
app.use(morgan('tiny')); // Log HTTP requests in a concise format

// Route handling
app.use('/user', require('./routes')); // All /user routes are handled in ./routes

// Catch-all route for undefined paths (404)
app.use((req, res) => {
  res.status(404).send({ url: `${req.originalUrl} not found` });
});

// Start the server
server.listen(port, () => {
  console.log('--------------------------------------------------------------');
  console.log(`Server started on port ${port}`); // Success message when server starts
  console.log('--------------------------------------------------------------');
});

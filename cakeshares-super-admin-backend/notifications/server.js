// Import required modules
const mongoose = require('mongoose'); // MongoDB ODM
const http = require('http'); // For creating HTTP server
const express = require('express'); // Web framework
const cors = require('cors'); // For enabling CORS
const useragent = require('express-useragent'); // To detect client device info
const morgan = require('morgan'); // Logger middleware

// Import models to initialize schemas
require('./models');

// Import configuration and helper functions
const { mongo_string, port } = require('./config'); // DB connection string and server port
const { registerSocketServer } = require('./helper/socketServer'); // WebSocket setup
const { allowedOrigins } = require('./helper'); // CORS allowed origins

// Use native JavaScript promises with mongoose
mongoose.Promise = global.Promise;

// Connect to MongoDB
mongoose
  .connect(mongo_string)
  .then(() => {
    console.log('MongoDB connected'); // Log successful connection
  })
  .catch(err => console.log(err)); // Log errors if connection fails

// Set the process title for identification (visible in process managers)
process.title = 'CAKESHARES-NOTIFICATION';

// Create express app and HTTP server
const app = express();
const server = http.createServer(app);

// Register socket.io server with CORS origin restrictions
registerSocketServer(server, allowedOrigins);

// Enable trust proxy for environments behind reverse proxies (like Nginx)
app.set('trust proxy', 1);

// Apply middleware
app.use(cors()); // Enable CORS
app.use(express.json({ limit: '50mb' })); // Parse incoming JSON with size limit
app.use(express.urlencoded({ limit: '50mb', extended: true })); // Parse URL-encoded data
app.use(useragent.express()); // Detect user agent info
app.use(morgan('tiny')); // Log HTTP requests in 'tiny' format

// Use notification routes
app.use('/notification', require('./routes'));

// Catch-all route for undefined endpoints
app.use((req, res) => {
  res.status(404).send({ url: `${req.originalUrl} not found` }); // Return 404 with missing URL
});

// Start the server
server.listen(port, () => {
  console.log('--------------------------------------------------------------');
  console.log(`Server started on port ${port}`); // Log server start message
  console.log('--------------------------------------------------------------');
});

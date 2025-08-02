const mongoose = require('mongoose'); // Import mongoose for database operations
const http = require('http'); // Import the HTTP module to create an HTTP server
const express = require('express'); // Import Express.js to handle server routes and middleware
const cors = require('cors'); // Import CORS middleware to handle Cross-Origin Resource Sharing
const useragent = require('express-useragent'); // Import middleware to parse user-agent data
const morgan = require('morgan'); // Import logging middleware to log HTTP requests
require('./models'); // Import all models from the models directory
const { mongo_string, port } = require('./config'); // Import MongoDB connection string and port number from config
// const { registerSocketServer } = require('./socketServer'); // Optional: Uncomment if Socket Server needs to be registered
const { allowedOrigins } = require('./helper'); // Import helper functions (like allowedOrigins for socket server)

// Set mongoose to use global Promise
mongoose.Promise = global.Promise;

// Connect to MongoDB using the connection string from the config file
mongoose
  .connect(mongo_string) // Attempt to connect to MongoDB
  .then(() => {
    console.log('MongoDB connected'); // Log success message when connected
  })
  .catch(err => console.log(err)); // Log error if connection fails

// Set process title to 'CAKESHARES-PRODUCT' for identification in system processes
// eslint-disable-next-line no-undef
process.title = 'CAKESHARES-PRODUCT';

// Initialize Express application
const app = express();
// Create an HTTP server using the Express app
const server = http.createServer(app);
// registerSocketServer(server, allowedOrigins); // Optional: Uncomment if Socket Server needs to be registered

// Set 'trust proxy' for Express to handle reverse proxies (useful when deployed behind load balancers)
app.set('trust proxy', 1);

// Use middleware to enable CORS and allow requests from allowed origins
app.use(cors());

// Parse incoming JSON requests with a limit of 50MB
app.use(express.json({ limit: '50mb' }));

// Parse incoming URL-encoded requests with a limit of 50MB and support for extended syntax
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Use useragent middleware to add user-agent information to the request object
app.use(useragent.express());

// Use morgan to log HTTP requests in a concise 'tiny' format
app.use(morgan('tiny'));

// Set up routing for '/product' endpoint, using routes defined in the './routes' module
app.use('/product', require('./routes'));

// If no routes match, send a 404 error with the URL that was not found
app.use((req, res) => {
  res.status(404).send({ url: `${req.originalUrl} not found` });
});

// Start the server and listen on the specified port
server.listen(port, () => {
  console.log('--------------------------------------------------------------');
  console.log(`Server started on port ${port}`); // Log message when server starts
  console.log('--------------------------------------------------------------');
});

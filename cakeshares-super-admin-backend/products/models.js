const mongoose = require('mongoose'); // Import mongoose for database operations
const path = require('path'); // Import path module to resolve file paths

// Function to fetch model based on the name and optional database
const FETCH_MODEL = (name, db = false) => {
  const { Schema } = mongoose; // Destructure Schema from mongoose

  // Load model file dynamically from the models directory
  // eslint-disable-next-line no-undef
  const model = require(path.resolve(`${__dirname}/../models/`, `${name}.js`));

  try {
    // Check if the model is a function (valid schema)
    if (typeof model === 'function') {
      const db_conn_check = ['cakeshares']; // List of databases to check for specific connections
      const { schema, collection } = model(mongoose); // Destructure schema and collection from the model

      // Ensure model name matches the collection name in the schema
      if (name !== collection) {
        throw new Error(`ERROR : NAME OF MODAL IS ${name} in schema its :${collection}`);
      }

      // Create a new schema with the provided schema and collection name
      const modelSchema = new Schema(schema, {
        collection, // Specify the collection name
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, // Add timestamps to the schema
      });

      // If a database is specified and it's part of the check list, use that specific DB connection
      if (db && db_conn_check.includes(db)) {
        const DB_CONN = mongoose.connection.useDb(db); // Use specific DB connection
        return DB_CONN.model(name, modelSchema); // Return the model for the specified database
      }

      // Otherwise, use the default mongoose connection
      return mongoose.model(name, modelSchema); // Return the model
    } else {
      // Throw an error if the model is missing or invalid
      throw new Error(`ERROR : MISSING MODEL FOR SCHEMA ${name}`);
    }
  } catch (err) {
    // Catch and log any errors during the model fetching process
    console.error('ERROR: ', err);
  }
};

// Global variables for models
global.ADMIN = FETCH_MODEL('admin'); // Admin model
global.ADMIN_JWT = FETCH_MODEL('admin_jwt'); // Admin JWT model
global.USER = FETCH_MODEL('user'); // User model
global.USER_JWT = FETCH_MODEL('user_jwt'); // User JWT model
global.BANK = FETCH_MODEL('bank'); // Bank model
global.INHERITANCE = FETCH_MODEL('inheritance'); // Inheritance model
global.ROLE = FETCH_MODEL('roles'); // Role model
global.PERMISSION = FETCH_MODEL('permissions'); // Permission model
global.PRODUCT = FETCH_MODEL('product'); // Product model
global.CATEGORY = FETCH_MODEL('category'); // Category model
global.INVESTMENT = FETCH_MODEL('investment'); // Investment model
global.NOTIFICATION = FETCH_MODEL('notification'); // Notification model
global.PRODUCT_ADVERTISEMENT = FETCH_MODEL('product_advertisement'); // Product advertisement model
global.WALLET = FETCH_MODEL('wallet'); // Wallet model
global.PRODUCT_EDIT_REQUEST = FETCH_MODEL('product_edit_request'); // Product edit request model
global.TRANSACTION = FETCH_MODEL('transaction'); // Transaction model
global.WISHLIST = FETCH_MODEL('wishlist'); // Wishlist model

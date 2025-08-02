// Importing required modules
const mongoose = require('mongoose');
const path = require('path');

// Function to dynamically fetch and register a mongoose model
const FETCH_MODEL = (name, db = false) => {
  const { Schema } = mongoose;

  // Dynamically require the model file from the models directory
  // eslint-disable-next-line no-undef
  const model = require(path.resolve(`${__dirname}/../models/`, `${name}.js`));

  try {
    // Check if the imported model is a function
    if (typeof model === 'function') {
      const db_conn_check = ['cakeshares']; // List of databases that require special handling
      const { schema, collection } = model(mongoose); // Get schema and collection name from model

      // Validate that the collection name matches the file name
      if (name !== collection) {
        throw new Error(`ERROR : NAME OF MODAL IS ${name} in schema its :${collection}`);
      }

      // Create a Mongoose Schema with timestamps
      const modelSchema = new Schema(schema, {
        collection,
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
      });

      // If db is provided and exists in db_conn_check, connect to that DB
      if (db && db_conn_check.includes(db)) {
        const DB_CONN = mongoose.connection.useDb(db);
        return DB_CONN.model(name, modelSchema);
      }

      // Otherwise, register the model on the default connection
      return mongoose.model(name, modelSchema);
    } else {
      // If model is not a function, throw an error
      throw new Error(`ERROR : MISSING MODEL FOR SCHEMA ${name}`);
    }
  } catch (err) {
    // Log any error that occurs during model fetching or schema registration
    console.error('ERROR: ', err);
  }
};

// Register and attach all required models to the global scope
global.ADMIN = FETCH_MODEL('admin');
global.ADMIN_JWT = FETCH_MODEL('admin_jwt');
global.USER = FETCH_MODEL('user');
global.USER_JWT = FETCH_MODEL('user_jwt');
global.BANK = FETCH_MODEL('bank');
global.INHERITANCE = FETCH_MODEL('inheritance');
global.ROLE = FETCH_MODEL('roles');
global.PERMISSION = FETCH_MODEL('permissions');
global.PRODUCT = FETCH_MODEL('product');
global.CATEGORY = FETCH_MODEL('category');
global.INVESTMENT = FETCH_MODEL('investment');
global.NOTIFICATION = FETCH_MODEL('notification');
global.MESSAGE = FETCH_MODEL('message');
global.CONVERSATION = FETCH_MODEL('conversation');
global.MESSAGE_REPORT = FETCH_MODEL('message_report');
global.MESSAGE_REPORT = FETCH_MODEL('wishlist'); // ⚠️ This line overwrites the previous MESSAGE_REPORT

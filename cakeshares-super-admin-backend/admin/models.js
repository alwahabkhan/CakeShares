// Import required modules
const mongoose = require('mongoose');
const path = require('path');

// Function to dynamically fetch and create a Mongoose model
const FETCH_MODEL = (name, db = false) => {
  const { Schema } = mongoose;

  // Dynamically require the model file using the name
  // __dirname ensures correct path resolution
  // eslint-disable-next-line no-undef
  const model = require(path.resolve(`${__dirname}/../models/`, `${name}.js`));

  try {
    // Check if the required model file exports a function
    if (typeof model === 'function') {
      // List of databases that require special DB connection handling
      const db_conn_check = ['cakeshares'];

      // Call the model function, passing mongoose, to get schema and collection name
      const { schema, collection } = model(mongoose);

      // Ensure the passed name and collection name match
      if (name !== collection) {
        throw new Error(`ERROR : NAME OF MODAL IS ${name} in schema its :${collection}`);
      }

      // Create a new Mongoose Schema with timestamps
      const modelSchema = new Schema(schema, {
        collection,
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
      });

      // If a database is specified and it exists in the db_conn_check list,
      // use that DB connection to register the model
      if (db && db_conn_check.includes(db)) {
        const DB_CONN = mongoose.connection.useDb(db);
        return DB_CONN.model(name, modelSchema);
      }

      // Register and return the model on the default DB connection
      return mongoose.model(name, modelSchema);
    } else {
      // If the model file didn't export a function, throw an error
      throw new Error(`ERROR : MISSING MODEL FOR SCHEMA ${name}`);
    }
  } catch (err) {
    // Log any errors that occurred during model creation
    console.error('ERROR: ', err);
  }
};

// Create and assign models to global variables for easy access
global.ADMIN = FETCH_MODEL('admin');
global.ADMIN_JWT = FETCH_MODEL('admin_jwt');
global.PERMISSION = FETCH_MODEL('permissions');
global.ROLE = FETCH_MODEL('roles');
global.WISHLIST = FETCH_MODEL('wishlist');

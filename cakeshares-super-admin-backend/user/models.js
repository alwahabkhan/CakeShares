// models.js

const mongoose = require('mongoose');
const path = require('path');

// Function to fetch and register a Mongoose model dynamically
const FETCH_MODEL = (name, db = false) => {
  const { Schema } = mongoose;

  // Dynamically require the model definition file from /models directory
  const model = require(path.resolve(`${__dirname}/../models/`, `${name}.js`));

  try {
    // Check if the imported model is a function (model factory)
    if (typeof model === 'function') {
      const db_conn_check = ['cakeshares']; // List of databases that require separate connections

      // Get schema and collection name by calling the model function
      const { schema, collection } = model(mongoose);

      // Ensure the model file name matches the declared collection name
      if (name !== collection) {
        throw new Error(`ERROR : NAME OF MODAL IS ${name} in schema its :${collection}`);
      }

      // Create a Mongoose schema with timestamps
      const modelSchema = new Schema(schema, {
        collection,
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, // Custom timestamp field names
      });

      // If a separate DB is specified and supported, use it
      if (db && db_conn_check.includes(db)) {
        const DB_CONN = mongoose.connection.useDb(db); // Use specific database
        return DB_CONN.model(name, modelSchema); // Return model from that DB
      }

      // Return model from default connection
      return mongoose.model(name, modelSchema);
    } else {
      // If model file doesn't export a function
      throw new Error(`ERROR : MISSING MODEL FOR SCHEMA ${name}`);
    }
  } catch (err) {
    // Catch and log errors
    console.error('ERROR: ', err);
  }
};

// Register all models globally so they can be accessed via global.MODEL_NAME
global.ADMIN = FETCH_MODEL('admin');
global.ADMIN_JWT = FETCH_MODEL('admin_jwt');
global.USER = FETCH_MODEL('user');
global.USER_JWT = FETCH_MODEL('user_jwt');
global.BANK = FETCH_MODEL('bank');
global.INHERITANCE = FETCH_MODEL('inheritance');
global.ROLE = FETCH_MODEL('roles');
global.PERMISSION = FETCH_MODEL('permissions');
global.PRODUCT = FETCH_MODEL('product');
global.INVESTMENT = FETCH_MODEL('investment');
global.WALLET = FETCH_MODEL('wallet');
global.KYC = FETCH_MODEL('kyc');
global.TRANSACTION = FETCH_MODEL('transaction');
global.NOTIFICATION = FETCH_MODEL('notification');
global.REQUEST_PAYMENT = FETCH_MODEL('request-payment');
global.PAYOUT = FETCH_MODEL('payout');

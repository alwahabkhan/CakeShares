/* eslint-disable multiline-ternary */
const bcryptjs = require('bcryptjs');
const aws = require('aws-sdk');
const jwt = require('jsonwebtoken');
const jwtDecode = require('jwt-decode');
const axios = require('axios');
const { ADMIN, ROLE, NOTIFICATION } = global;
const { secret, aws_access_key, aws_secret_access_key, aws_region, aws_s3_bucket_name, base_url, access_key, stripe_secrete_key } = require('../config');
const { generateFromEmail } = require('unique-username-generator');
const bucketName = aws_s3_bucket_name;
const region = aws_region;
const accessKeyId = aws_access_key;
const secretAccessKey = aws_secret_access_key;

const s3 = new aws.S3({
  region,
  accessKeyId,
  secretAccessKey,
});

// --------------- Bunny CDN --------------------

// const REGION = 'uk'; // Set to an empty string if in the German region
// const BASE_HOSTNAME = 'storage.bunnycdn.com';
// const HOSTNAME = REGION ? `${REGION}.${BASE_HOSTNAME}` : BASE_HOSTNAME;

// const STORAGE_ZONE_NAME = 'cakeshares';
// const ACCESS_KEY = 'a1a76931-8cc8-4e2c-9e4d-817873e0ff6dcbc70055-f3e3-4398-a0e3-6b4678c78a68';

// --------------- Bunny CDN --------------------

const apiKey = "947d7c0a-1ae0-4d60-8ba52e0080ce-6363-45fc";
const storageZoneName = "cakeshares";
const storageZoneUploadUrl = `https://storage.bunnycdn.com/${storageZoneName}`;
const publicAccessUrl = "https://cakeshares.b-cdn.net"; // Base URL for accessing uploaded images


// --------------- Bunny CDN --------------------


const stripe = require('stripe')(stripe_secrete_key);

exports.allowedOrigins = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3004'];

exports.pagination = (items, page, totalItems, itemsPerPage, getAll) => {
  items = items || [];
  page = page || 1;
  totalItems = totalItems || 0;
  itemsPerPage = itemsPerPage || 10;
  return {
    items,
    currentPage: page,
    hasNextPage: getAll === 'true' || getAll === true ? false : itemsPerPage * page < totalItems,
    hasPreviousPage: page > 1,
    nextPage: page + 1,
    previousPage: page - 1,
    lastPage: Math.ceil(totalItems / itemsPerPage),
    totalItems,
  };
};

exports.filterQuery = req => ({
  ...req.query,
  page: req.query.page ? Number(req.query.page) : 1,
  itemsPerPage: req.query.itemsPerPage ? Number(req.query.itemsPerPage) : req.query.perPage ? Number(req.query.perPage) : 10,
  searchText: req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText ? req.query.searchText : '',
  startDate: req.query.startDate !== 'null' && req.query.startDate !== 'undefined' && req.query.startDate ? req.query.startDate : '',
  endDate: req.query.endDate !== 'null' && req.query.endDate !== 'undefined' && req.query.endDate ? req.query.endDate : '',
  getAll: req.query.getAll !== 'null' && req.query.getAll !== 'undefined' && (req.query.getAll === 'true' ? true : req.query.getAll === 'false' ? false : false),
});

exports.filterUserQuery = req => ({
  ...req.query,
  page: req.query.page ? Number(req.query.page) : 1,
  itemsPerPage: req.query.itemsPerPage ? Number(req.query.itemsPerPage) : req.query.perPage ? Number(req.query.perPage) : 10,
  searchText: req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText ? req.query.searchText : '',
  startDate: req.query.startDate !== 'null' && req.query.startDate !== 'undefined' && req.query.startDate ? req.query.startDate : '',
  endDate: req.query.endDate !== 'null' && req.query.endDate !== 'undefined' && req.query.endDate ? req.query.endDate : '',
  type: req.query.type !== 'null' && req.query.type !== 'undefined' && req.query.type ? req.query.type : '',
  kycLevel: req.query.kycLevel !== 'null' && req.query.kycLevel !== 'undefined' && req.query.kycLevel ? Number(req.query.kycLevel) : '',
  status: req.query.status !== 'null' && req.query.status !== 'undefined' && req.query.status ? req.query.status : '',
  accType: req.query.accType !== 'null' && req.query.accType !== 'undefined' && req.query.accType ? req.query.accType : '',
  section: req.query.section !== 'null' && req.query.section !== 'undefined' && req.query.section ? req.query.section : '',
});

exports.hashPassword = password => {
  const salt = bcryptjs.genSaltSync(10);
  const passwordHashed = bcryptjs.hashSync(password, salt);
  return passwordHashed;
};

exports.comparePassword = (password, hashedPassword) => {
  return bcryptjs.compareSync(password, hashedPassword);
};

exports.parseJSON = json => {
  try {
    return typeof json === 'string' ? JSON.parse(json) : json;
  } catch (error) {
    throw new Error('Invalid JSON Format!');
  }
};

// exports.uploadImages = async (inputFiles, folderName) => {
//   const uploadResults = {};
//   const locations = {};

//   const mimeTypes = {
//     'image/jpeg': 'jpg',
//     'image/jpg': 'jpg',
//     'image/png': 'png',
//     'application/pdf': 'pdf',
//   };

//   const uploadFile = async (file, key) => {
//     let filename = file.originalname;
//     const fileExtension = mimeTypes[file.mimetype];
//     if (!filename.includes(`.${fileExtension}`)) {
//       filename += `.${fileExtension}`;
//     }

//     // Replace unnecessary characters with underscores in the filename
//     filename = filename.replace(/[^a-zA-Z0-9._]/g, '_');
//     const uploadPath = `${folderName}/${filename}`;

//     try {
//       const uploadResult = await s3
//         .upload({
//           Bucket: bucketName,
//           Body: file.buffer,
//           Key: uploadPath,
//           ContentType: file.mimetype,
//         })
//         .promise();

//       if (!uploadResults[key]) {
//         uploadResults[key] = [];
//       }
//       if (!locations[key]) {
//         locations[key] = [];
//       }
//       uploadResults[key].push(uploadResult.key);
//       locations[key].push(uploadResult.Location);
//     } catch ({ message }) {
//       throw new Error(`Error uploading ${filename} : ${message}`);
//     }
//   };

//   try {
//     // Check if inputFiles is a single file or multiple files
//     if (inputFiles && inputFiles.fieldname && inputFiles.buffer) {
//       // Single file scenario
//       await uploadFile(inputFiles, inputFiles.fieldname);
//     } else if (inputFiles && typeof inputFiles === 'object') {
//       // Multiple files scenario
//       const uploadPromises = [];
//       for (const key in inputFiles) {
//         if (Object.prototype.hasOwnProperty.call(inputFiles, key)) {
//           const fileArray = Array.isArray(inputFiles[key]) ? inputFiles[key] : [inputFiles[key]];
//           fileArray.forEach(file => {
//             if (file && file.buffer) {
//               uploadPromises.push(uploadFile(file, key));
//             }
//           });
//         }
//       }
//       await Promise.all(uploadPromises);
//     }
//   } catch ({ message }) {
//     throw new Error(message);
//   }

//   return { uploadResults, locations };
// };


exports.uploadImages = async (inputFiles, folderName) => {
  // console.log(inputFiles, folderName)
  const uploadResults = {};
  const locations = {};

  const mimeTypes = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "application/pdf": "pdf",
  };

  // console.log("Test 1")
  const uploadFile = async (file, key) => {
    // console.log("Test 2", file)
    // const fileData = await fs.readFile(file);
    // console.log("Test 3", fileData)
    let filename = file.originalname;
    const fileExtension = mimeTypes[file.mimetype];

    if (!filename.includes(`.${fileExtension}`)) {
      filename += `.${fileExtension}`;
    }

    // Sanitize filename
    filename = filename.replace(/[^a-zA-Z0-9._]/g, "_");
    const uploadPath = `${folderName}/${filename}`;
    const uploadUrl = `${storageZoneUploadUrl}/${uploadPath}`;
    const downloadUrl = `${publicAccessUrl}/${uploadPath}`;
    // console.log("Test 4", uploadUrl)

    try {
      // Upload file using PUT request
      // const response = await axios.put(uploadUrl, fileData, {})
      const response = await axios.put(uploadUrl, file.buffer, {
        headers: {
          "AccessKey": apiKey,
          "Content-Type": "application/octet-stream",
        },
      });
      // const response = await axios.put(uploadUrl, file.buffer, {
      //   headers: {
      //     "AccessKey": ACCESS_KEY,
      //     "Content-Type": file.mimetype,
      //   },
      // });
      // console.log("response => ", response);

      if (response.status === 201) {
        if (!uploadResults[key]) uploadResults[key] = [];
        if (!locations[key]) locations[key] = [];

        uploadResults[key].push(uploadPath);
        locations[key].push(downloadUrl);
      } else {
        throw new Error(`Upload failed: ${response.statusText}`);
      }
    } catch (error) {
      throw new Error(`Error uploading ${filename}: ${error.response?.data || error.message}`);
    }
  };

  try {
    if (inputFiles?.fieldname && inputFiles?.buffer) {
      // console.log("Single Data", uploadUrl)
    // Single file upload
      await uploadFile(inputFiles, inputFiles.fieldname);
    } else if (inputFiles && typeof inputFiles === "object") {
      // Multiple files upload
      const uploadPromises = [];

      for (const key in inputFiles) {
        if (Object.prototype.hasOwnProperty.call(inputFiles, key)) {
          const fileArray = Array.isArray(inputFiles[key]) ? inputFiles[key] : [inputFiles[key]];
          fileArray.forEach((file) => {
            // console.log("M => Single Data", file)
            if (file?.buffer) {
              uploadPromises.push(uploadFile(file, key));
            }
          });
        }
      }

      await Promise.all(uploadPromises);
    }
  } catch (error) {
    throw new Error(error.message);
  }
  console.log("uploadResults => ", uploadResults, "locations => ", locations)
  return { uploadResults, locations };
};


// Generate a pre-signed URL for an S3 object
exports.generatePreSignedUrl = async key => {
  try {
    // If 'key' is an array, get the first element; otherwise, use the key directly
    const singleKey = Array.isArray(key) ? key[0] : key;

    // Generate a pre-signed URL for the 'getObject' operation from S3
    const signedUrl = s3.getSignedUrl('getObject', {
      Bucket: bucketName,
      Key: singleKey,
      Expires: 60, // URL expires in 60 seconds
    });

    return signedUrl;
  } catch (error) {
    // In case of error, throw a new error message
    throw new Error('Error generating signed URL');
  }
};

// Remove an object from S3
exports.removeFromS3 = async fileName => {
  try {
    const params = {
      Bucket: bucketName, // Bucket name
      Key: fileName,      // Object's key in S3
    };

    // Delete object from S3
    let response = await s3.deleteObject(params).promise();
    return response; // Return the response from S3
  } catch {
    // If error occurs, return a default delete marker response
    return { DeleteMarker: false };
  }
};

// Generate a unique username based on the user's email
exports.generateUsername = async email => {
  let genUsername = generateFromEmail(email, 3); // Generate a username from the email

  // Check if the generated username already exists
  let isAlreadyExists = await USER.findOne({ username: genUsername });

  // Keep generating new usernames until one is found that doesn't exist
  while (isAlreadyExists) {
    genUsername = generateFromEmail(email, 3);
    isAlreadyExists = await USER.findOne({ username: genUsername });
  }

  return genUsername; // Return the generated username
};

// Generate a JWT token with a payload
exports.generateToken = payload => {
  const token = jwt.sign(payload, secret, {
    expiresIn: '2 hours', // Token expires in 2 hours
    algorithm: 'HS256',    // Using HS256 algorithm
  });

  return token; // Return the generated token
};

// Decrypt a JWT token and extract its 'issued at' and 'expiration' dates
exports.decryptToken = token => {
  const decrypted = jwtDecode(token); // Decode the JWT token
  const iat = new Date(decrypted.iat * 1000); // 'Issued at' date
  const exp = new Date(decrypted.exp * 1000); // 'Expiration' date

  return { iat, exp }; // Return both dates
};

// Create a notification for recipients with specific data
exports.createNotification = async (recipients, notificationData, adminRoles, socketNotifications) => {
  if (!notificationData) {
    return false; // If no notification data, return false
  }

  try {
    const { actionType, title, message } = notificationData; // Extract data from notificationData

    let adminIds = [];
    if (adminRoles?.length > 0) {
      // If there are admin roles, fetch the admin IDs
      const roles = await ROLE.find({ type: { $in: adminRoles } }).select('_id');
      const roleIds = roles.map(role => role._id);

      // Find admins that belong to those roles
      const admins = await ADMIN.find({ roles: { $in: roleIds } }).select('_id');
      adminIds = admins.map(admin => admin._id);
    }

    // Combine recipients and adminIds, remove duplicates
    const allRecipients = [...new Set([...recipients, ...adminIds])];

    // Create notifications for all recipients
    const createdNotifications = await Promise.all(
      allRecipients.map((recipientId, index) =>
        NOTIFICATION.create({
          recipientId,
          actionType,
          title,
          message: message[index],
        }),
      ),
    );

    // Send socket notifications based on the provided flags
    if (socketNotifications?.sellerNotification) {
      await this.sendSocketNotification({ event: 'sellerNotification' });
    }
    if (socketNotifications?.buyerNotification) {
      await this.sendSocketNotification({ event: 'buyerNotification' });
    }
    if (socketNotifications?.adminNotification) {
      await this.sendSocketNotification({ event: 'adminNotification' });
    }

    return createdNotifications; // Return created notifications
  } catch (error) {
    console.error('Error creating notification:', error); // Log any errors
    return {}; // Return an empty object in case of error
  }
};

// Send a socket notification to a given URL
exports.sendSocketNotification = async payload => {
  try {
    const headers = {
      Authorization: `Bearer ${access_key}`, // Authorization header with access key
    };

    // Make a POST request to send the socket notification
    await axios.post(`${base_url}/notification/v1/send-socket-notification`, payload, {
      headers,
    });
  } catch (error) {
    console.error('Error calling common service:', error); // Log any errors
  }
};

// Extract the key from a URL
exports.extractKey = async url => {
  return url.split('.com/')[1]; // Return the part of the URL after '.com/'
};

// Create a customer in Stripe when a user signs up
exports.createCustomerInStripeWhenSignUp = async (email, name) => {
  try {
    console.log(stripe_secrete_key); // Log the secret key (for debugging purposes)

    // Create a new customer in Stripe
    const customer = await stripe.customers.create({
      email,
      name,
    });

    return customer; // Return the created customer
  } catch (error) {
    console.error('Error creating customer in Stripe:', error); // Log any errors
    return null; // Return null in case of an error
  }
};

// Filter users based on a search query
exports.userFilter = async query => {
  const myQuery = {
    $or: [{ fullName: { $regex: `.*${query}.*`, $options: 'i' } }, { type: { $regex: `.*${query}.*`, $options: 'i' } }],
  };

  // Find users that match the query
  const userFilter = await USER.find(myQuery).select('_id');
  return userFilter.map(e => e._id); // Return the IDs of matching users
};

// Filter users based on a specific parameter
exports.userTypeFilter = async (query, parameter) => {
  const myQuery = {
    $or: [{ [parameter]: { $regex: `.*${query}.*`, $options: 'i' } }],
  };

  // Find users based on the query for the given parameter
  const userFilter = await USER.find(myQuery).select('_id');
  return userFilter.map(e => e._id); // Return the IDs of matching users
};

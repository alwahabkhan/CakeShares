/* eslint-disable multiline-ternary */
const bcryptjs = require('bcryptjs'); // Library for hashing and comparing passwords
const aws = require('aws-sdk'); // AWS SDK to interact with AWS services like S3
const jwt = require('jsonwebtoken'); // Library to work with JSON Web Tokens
const jwtDecode = require('jwt-decode'); // Used to decode JWTs without verifying them
const { USER, ADMIN, ROLE, PRODUCT, NOTIFICATION, CATEGORY } = global; // Global variables
const { S3 } = aws;
const axios = require('axios'); // HTTP client for making requests
const {
  secret,
  aws_access_key,
  aws_secret_access_key,
  aws_region,
  aws_s3_bucket_name,
  access_key,
  base_url
} = require('../config'); // Configuration file

// AWS S3 configuration
const bucketName = aws_s3_bucket_name;
const region = aws_region;
const accessKeyId = aws_access_key;
const secretAccessKey = aws_secret_access_key;

// Initialize S3 instance with credentials
const s3 = new S3({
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

// Allowed CORS origins
exports.allowedOrigins = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3004'];

// Pagination utility function
exports.pagination = (items, page, totalItems, itemsPerPage, getAll) => {
  items = items || [];
  page = page || 1;
  totalItems = totalItems || 0;
  itemsPerPage = itemsPerPage || 10;

  return {
    items,
    currentPage: page,
    hasNextPage: getAll === 'true' ? false : itemsPerPage * page < totalItems,
    hasPreviousPage: page > 1,
    nextPage: page + 1,
    previousPage: page - 1,
    lastPage: Math.ceil(totalItems / itemsPerPage),
    totalItems,
  };
};

// Filter query parameters from request
exports.filterQuery = req => ({
  ...req.query,
  page: req.query.page ? Number(req.query.page) : 1,
  itemsPerPage: req.query.itemsPerPage ? Number(req.query.itemsPerPage) : req.query.perPage ? Number(req.query.perPage) : 10,
  searchText: req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText ? req.query.searchText : '',
  startDate: req.query.startDate !== 'null' && req.query.startDate !== 'undefined' && req.query.startDate ? req.query.startDate : '',
  endDate: req.query.endDate !== 'null' && req.query.endDate !== 'undefined' && req.query.endDate ? req.query.endDate : '',
  getAll: req.query.getAll !== 'null' && req.query.getAll !== 'undefined' && req.query.getAll ? Boolean(req.query.getAll) : false,
});

// Similar filter logic for user-specific queries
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

// Advanced search filter query
exports.filterAdvancedSearchQuery = req => ({
  ...req.query,
  page: req.query.page ? Number(req.query.page) : 1,
  itemsPerPage: req.query.itemsPerPage ? Number(req.query.itemsPerPage) : req.query.perPage ? Number(req.query.perPage) : 10,
  searchText: req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText ? req.query.searchText : '',
  investmentType: req.query.investmentType !== 'null' && req.query.investmentType !== 'undefined' && req.query.investmentType ? req.query.investmentType : '',
  kycLevel: req.query.kycLevel !== 'null' && req.query.kycLevel !== 'undefined' && req.query.kycLevel ? Number(req.query.kycLevel) : '',
  minInvestmentVolume: req.query.minInvestmentVolume !== 'null' && req.query.minInvestmentVolume !== 'undefined' && req.query.minInvestmentVolume ? Number(req.query.minInvestmentVolume) : '',
  maxInvestmentVolume: req.query.maxInvestmentVolume !== 'null' && req.query.maxInvestmentVolume !== 'undefined' && req.query.maxInvestmentVolume ? Number(req.query.maxInvestmentVolume) : '',
  valueRaised: req.query.valueRaised !== 'null' && req.query.valueRaised !== 'undefined' && req.query.valueRaised ? Number(req.query.valueRaised) : '',
  minimumBackers: req.query.minimumBackers !== 'null' && req.query.minimumBackers !== 'undefined' && req.query.minimumBackers ? Number(req.query.minimumBackers) : '',
  country: req.query.country !== 'null' && req.query.country !== 'undefined' && req.query.country ? req.query.country : '',
  daysLeft: req.query.daysLeft !== 'null' && req.query.daysLeft !== 'undefined' && req.query.daysLeft ? Number(req.query.daysLeft) : '',
  maxAnnualCost: req.query.maxAnnualCost !== 'null' && req.query.maxAnnualCost !== 'undefined' && req.query.maxAnnualCost ? Number(req.query.maxAnnualCost) : '',
});

// Hashes a password using bcrypt
exports.hashPassword = password => {
  const salt = bcryptjs.genSaltSync(10);
  const passwordHashed = bcryptjs.hashSync(password, salt);
  return passwordHashed;
};

// Compares plain password with hashed password
exports.comparePassword = (password, hashedPassword) => {
  return bcryptjs.compareSync(password, hashedPassword);
};

// Safely parse JSON and throw error if invalid
exports.parseJSON = json => {
  try {
    return typeof json === 'string' ? JSON.parse(json) : json;
  } catch (error) {
    throw new Error('Invalid JSON Format!');
  }
};

// Upload images to BunnyCDN and return uploaded paths and public URLs
exports.uploadImages = async (inputFiles, folderName) => {
  const uploadResults = {};
  const locations = {};

  const mimeTypes = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "application/pdf": "pdf",
  };

  // Helper function to upload a single file
  const uploadFile = async (file, key) => {
    let filename = file.originalname;
    const fileExtension = mimeTypes[file.mimetype];

    if (!filename.includes(`.${fileExtension}`)) {
      filename += `.${fileExtension}`;
    }

    // Replace unsupported characters in file name
    filename = filename.replace(/[^a-zA-Z0-9._]/g, "_");
    const uploadPath = `${folderName}/${filename}`;
    const uploadUrl = `${storageZoneUploadUrl}/${uploadPath}`;
    const downloadUrl = `${publicAccessUrl}/${uploadPath}`;

    try {
      // Upload to BunnyCDN using PUT request
      const response = await axios.put(uploadUrl, file.buffer, {
        headers: {
          "AccessKey": apiKey,
          "Content-Type": "application/octet-stream",
        },
      });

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
      // Single file upload
      await uploadFile(inputFiles, inputFiles.fieldname);
    } else if (inputFiles && typeof inputFiles === "object") {
      // Multiple files upload
      const uploadPromises = [];

      for (const key in inputFiles) {
        if (Object.prototype.hasOwnProperty.call(inputFiles, key)) {
          const fileArray = Array.isArray(inputFiles[key]) ? inputFiles[key] : [inputFiles[key]];
          fileArray.forEach((file) => {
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

  console.log("uploadResults => ", uploadResults, "locations => ", locations);
  return { uploadResults, locations };
};

// Generate pre-signed URL from AWS S3 for accessing a file
exports.generatePreSignedUrl = async key => {
  try {
    const singleKey = Array.isArray(key) ? key[0] : key;
    const signedUrl = s3.getSignedUrl('getObject', {
      Bucket: bucketName,
      Key: singleKey,
      Expires: 604800, // Link expiry in seconds (7 days)
    });

    return signedUrl;
  } catch (error) {
    throw new Error('Error generating pre-signed URL');
  }
};

// Function to remove a file from AWS S3 bucket
exports.removeFromS3 = async fileName => {
  try {
    const params = {
      Bucket: bucketName, // S3 bucket name
      Key: fileName, // File to be deleted
    };
    let response = await s3.deleteObject(params).promise(); // Deletes object from S3
    return response; // Return the response of deletion
  } catch {
    return { DeleteMarker: false }; // Return failure marker if error occurs
  }
};

// Function to generate JWT token
exports.generateToken = payload => {
  const token = jwt.sign(payload, secret, {
    expiresIn: '2 hours', // Token expiration time
    algorithm: 'HS256', // Encryption algorithm
  });

  return token; // Return the generated token
};

// Function to decode JWT token and extract issued and expiry times
exports.decryptToken = token => {
  const decrypted = jwtDecode(token); // Decode the token
  const iat = new Date(decrypted.iat * 1000); // Convert issued at time to Date
  const exp = new Date(decrypted.exp * 1000); // Convert expiry time to Date
  return { iat, exp }; // Return the dates
};

// Filter admins based on search query
exports.adminFilter = async query => {
  const myQuery = {
    fullName: { $regex: `.*${query}.*`, $options: 'i' }, // Case-insensitive match
  };

  const adminFilter = await ADMIN.find(myQuery).select('_id'); // Get matching admins
  return adminFilter.map(e => e._id); // Return only IDs
};

// Filter users by name or seller type
exports.userFilter = async query => {
  const myQuery = {
    $or: [
      { fullName: { $regex: `.*${query}.*`, $options: 'i' } }, // Name match
      { sellerType: { $regex: `.*${query}.*`, $options: 'i' } } // Seller type match
    ],
  };

  const userFilter = await USER.find(myQuery).select('_id'); // Get matching users
  return userFilter.map(e => e._id); // Return only IDs
};

// Filter products by name
exports.productFilter = async query => {
  const myQuery = {
    $or: [{ productName: { $regex: `.*${query}.*`, $options: 'i' } }], // Name match
  };

  const productFilter = await PRODUCT.find(myQuery).select('_id'); // Get matching products
  return productFilter.map(e => e._id); // Return only IDs
};

// Filter investment types by name
exports.investmentTypeFilter = async query => {
  const myQuery = {
    name: { $regex: '.*' + query + '.*', $options: 'i' }, // Name match (case-insensitive)
  };

  const investmentTypeFilter = await CATEGORY.find(myQuery).select('_id'); // Get matching types
  return investmentTypeFilter.map(e => e._id); // Return only IDs
};

// Create notifications for multiple recipients including admins with specific roles
exports.createNotification = async (recipients, notificationData, adminRoles, socketNotifications) => {
  if (!notificationData) {
    return false; // Exit if notification data is not provided
  }

  try {
    const { actionType, title, message } = notificationData; // Destructure notification data

    let adminIds = [];
    if (adminRoles?.length > 0) {
      const roles = await ROLE.find({ type: { $in: adminRoles } }).select('_id'); // Get roles by type
      const roleIds = roles.map(role => role._id); // Extract role IDs

      const admins = await ADMIN.find({ roles: { $in: roleIds } }).select('_id'); // Get admins with those roles
      adminIds = admins.map(admin => admin._id); // Extract admin IDs
    }

    const allRecipients = [...new Set([...recipients, ...adminIds])]; // Merge recipients and remove duplicates

    // Create notifications for each recipient
    const createdNotifications = await Promise.all(
      allRecipients.map((recipientId, index) =>
        NOTIFICATION.create({
          recipientId,
          actionType,
          title,
          message: message[index], // Assume message is an array aligned with recipients
        }),
      ),
    );

    // Send socket notifications if specified
    if (socketNotifications?.sellerNotification) {
      await this.sendSocketNotification({ event: 'sellerNotification' });
    }
    if (socketNotifications?.buyerNotification) {
      await this.sendSocketNotification({ event: 'buyerNotification' });
    }
    if (socketNotifications?.adminNotification) {
      await this.sendSocketNotification({ event: 'adminNotification' });
    }

    return createdNotifications; // Return all created notifications
  } catch (error) {
    console.error('Error creating notification:', error); // Log error
    return {}; // Return empty object on failure
  }
};

// Send socket notification to external service
exports.sendSocketNotification = async payload => {
  try {
    const headers = {
      Authorization: `Bearer ${access_key}`, // Auth header
    };
    await axios.post(`${base_url}/notification/v1/send-socket-notification`, payload, {
      headers, // Send with auth headers
    });
  } catch (error) {
    console.error('Error calling common service:', error); // Log error on failure
  }
};

// Required external libraries and modules
const bcryptjs = require('bcryptjs'); // For password hashing
const fs = require('fs'); // File system module
const path = require('path'); // For handling file paths
const https = require('https'); // HTTPS module for requests
const axios = require('axios'); // HTTP client for making requests
const jwt = require('jsonwebtoken'); // For creating JWT tokens
const jwtDecode = require('jwt-decode'); // For decoding JWT tokens
const { secret, aws_s3_bucket_name, aws_region, aws_access_key, aws_secret_access_key } = require('../config'); // Config variables
const { ROLE } = require('../models'); // MongoDB model
const aws = require('aws-sdk'); // AWS SDK

// AWS S3 configuration
const bucketName = aws_s3_bucket_name;
const region = aws_region;
const accessKeyId = aws_access_key;
const secretAccessKey = aws_secret_access_key;

// --------------- Bunny CDN --------------------
// Bunny CDN configuration values (commented out for now)
// const REGION = 'uk';
// const BASE_HOSTNAME = 'storage.bunnycdn.com';
// const HOSTNAME = REGION ? `${REGION}.${BASE_HOSTNAME}` : BASE_HOSTNAME;
// const STORAGE_ZONE_NAME = 'cakeshares';
// const ACCESS_KEY = 'your-access-key';
// --------------- Bunny CDN --------------------

// Bunny CDN active configuration
const apiKey = "947d7c0a-1ae0-4d60-8ba52e0080ce-6363-45fc"; // Bunny API key
const storageZoneName = "cakeshares"; // Storage zone name
const storageZoneUploadUrl = `https://storage.bunnycdn.com/${storageZoneName}`; // Upload URL
const publicAccessUrl = "https://cakeshares.b-cdn.net"; // Public base URL for accessing files

// AWS S3 instance
const s3 = new aws.S3({
  region,
  accessKeyId,
  secretAccessKey,
});

// Hash plain text password using bcrypt
exports.hashPassword = text => {
  const salt = bcryptjs.genSaltSync(10);
  const passwordHashed = bcryptjs.hashSync(text, salt);
  return passwordHashed;
};

// Compare plain text with hashed password
exports.comparePassword = (text, hash) => {
  return bcryptjs.compareSync(text, hash);
};

// Generate JWT token with payload
exports.generateToken = payload => {
  const token = jwt.sign(payload, secret, {
    expiresIn: '30 days', // Token valid for 30 days
    algorithm: 'HS256',
  });
  return token;
};

// Decode JWT token
exports.decodeToken = token => {
  return jwtDecode(token);
};

// Filter query parameters for pagination, search, and date
exports.filterQuery = req => ({
  ...req.query,
  page: req.query.page ? Number(req.query.page) : 1,
  itemsPerPage: req.query.itemsPerPage ? Number(req.query.itemsPerPage) : req.query.perPage ? Number(req.query.perPage) : 10,
  searchText: req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText ? req.query.searchText : '',
  startDate: req.query.startDate !== 'null' && req.query.startDate !== 'undefined' && req.query.startDate ? req.query.startDate : '',
  endDate: req.query.endDate !== 'null' && req.query.endDate !== 'undefined' && req.query.endDate ? req.query.endDate : '',
});

// Create pagination response object
exports.pagination = (items = [], page = 1, totalItems = 0, itemsPerPage = 5, getAll) => {
  return {
    currentPage: page,
    hasNextPage: getAll === 'true' ? false : itemsPerPage * page < totalItems,
    hasPreviousPage: page > 1,
    nextPage: page + 1,
    previousPage: page - 1,
    lastPage: Math.ceil(totalItems / itemsPerPage),
    totalItems,
    items,
  };
};

// Get role IDs matching a query string (case insensitive)
exports.rolesFilter = async query => {
  const myQuery = {
    type: { $regex: `.*${query}.*`, $options: 'i' },
  };

  const rolesFilter = await ROLE.find(myQuery).select('_id');
  return rolesFilter.map(e => e._id);
};

// Upload images/files to BunnyCDN
exports.uploadImages = async (inputFiles, folderName) => {
  const uploadResults = {};
  const locations = {};

  const mimeTypes = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "application/pdf": "pdf",
  };

  // Function to handle single file upload
  const uploadFile = async (file, key) => {
    let filename = file.originalname;
    const fileExtension = mimeTypes[file.mimetype];

    // Add missing extension
    if (!filename.includes(`.${fileExtension}`)) {
      filename += `.${fileExtension}`;
    }

    // Sanitize file name
    filename = filename.replace(/[^a-zA-Z0-9._]/g, "_");
    const uploadPath = `${folderName}/${filename}`;
    const uploadUrl = `${storageZoneUploadUrl}/${uploadPath}`;
    const downloadUrl = `${publicAccessUrl}/${uploadPath}`;

    try {
      // Upload file to BunnyCDN
      const response = await axios.put(uploadUrl, file.buffer, {
        headers: {
          "AccessKey": apiKey,
          "Content-Type": "application/octet-stream",
        },
      });

      // If upload successful, store the path and public URL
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
    // Single file upload
    if (inputFiles?.fieldname && inputFiles?.buffer) {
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

  // Log and return upload results and public URLs
  console.log("uploadResults => ", uploadResults, "locations => ", locations)
  return { uploadResults, locations };
};

// Remove a file from AWS S3 bucket
exports.removeFromS3 = async fileName => {
  try {
    const params = {
      Bucket: aws_s3_bucket_name,
      Key: fileName,
    };
    let response = await s3.deleteObject(params).promise();
    return response;
  } catch {
    return { DeleteMarker: false };
  }
};

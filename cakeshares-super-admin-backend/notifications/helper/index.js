const jwt = require('jsonwebtoken');
const jwtDecode = require('jwt-decode');
const { getSocketServerInstance } = require('./socketHandlers/socketStore');
const { ADMIN, ROLE, USER, PRODUCT, NOTIFICATION } = global;
const { secret, access_key, base_url } = require('../config');
const axios = require('axios');

// Allowed CORS origins
exports.allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3004',
  'https://superadmin.cake-shares.com',
  'https://cake-shares.com',
  'https://admin.cake-shares.com'
];

// Filters query parameters for pagination, search, and date range
exports.filterQuery = req => ({
  ...req.query,
  page: req.query.page ? Number(req.query.page) : 1,
  itemsPerPage: req.query.itemsPerPage ? Number(req.query.itemsPerPage) : req.query.perPage ? Number(req.query.perPage) : 10,
  searchText: req.query.searchText !== 'null' && req.query.searchText !== 'undefined' && req.query.searchText ? req.query.searchText : '',
  startDate: req.query.startDate !== 'null' && req.query.startDate !== 'undefined' && req.query.startDate ? req.query.startDate : '',
  endDate: req.query.endDate !== 'null' && req.query.endDate !== 'undefined' && req.query.endDate ? req.query.endDate : '',
  getAll: req.query.getAll !== 'null' && req.query.getAll !== 'undefined' && req.query.getAll ? Boolean(req.query.getAll) : false,
});

// Pagination metadata generator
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

// Generates a JWT token with a 2-hour expiration
exports.generateToken = payload => {
  const token = jwt.sign(payload, secret, {
    expiresIn: '2 hours',
    algorithm: 'HS256',
  });

  return token;
};

// Decrypts and decodes a JWT token to get iat and exp
exports.decryptToken = token => {
  const decrypted = jwtDecode(token);
  const iat = new Date(decrypted.iat * 1000);
  const exp = new Date(decrypted.exp * 1000);
  return { iat, exp };
};

// Creates notification entries for recipients and sends socket notifications if enabled
exports.createNotification = async (recipients, notificationData, adminRoles, socketNotifications) => {
  if (!notificationData) {
    return false;
  }

  try {
    const { actionType, title, message } = notificationData;

    let adminIds = [];

    // Get admin IDs based on roles
    if (adminRoles?.length > 0) {
      const roles = await ROLE.find({ type: { $in: adminRoles } }).select('_id');
      const roleIds = roles.map(role => role._id);

      const admins = await ADMIN.find({ roles: { $in: roleIds } }).select('_id');
      adminIds = admins.map(admin => admin._id);
    }

    // Combine recipients and admins, removing duplicates
    const allRecipients = [...new Set([...recipients, ...adminIds])];

    // Create notifications for each recipient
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

    // Send real-time notifications via socket if enabled
    if (socketNotifications?.sellerNotification) {
      await this.sendSocketNotification({ event: 'sellerNotification' });
    }
    if (socketNotifications?.buyerNotification) {
      await this.sendSocketNotification({ event: 'buyerNotification' });
    }
    if (socketNotifications?.adminNotification) {
      await this.sendSocketNotification({ event: 'adminNotification' });
    }

    return createdNotifications;
  } catch (error) {
    console.error('Error creating notification:', error);
    return {};
  }
};

// Sends socket notifications to external service via HTTP request
exports.sendSocketNotification = async payload => {
  try {
    const headers = {
      Authorization: `Bearer ${access_key}`,
    };
    await axios.post(`${base_url}/notification/v1/send-socket-notification`, payload, {
      headers,
    });
  } catch (error) {
    console.error('Error calling common service:', error);
  }
};

// Removes all spaces from the given string
exports.removeSpaces = (str = '') => {
  return str.replace(/ /g, '');
};

// Searches users and admins by name and returns their IDs
exports.filterParticipants = async query => {
  const myQuery = {
    fullName: { $regex: `.*${query}.*`, $options: 'i' },
  };

  const [userResults, adminResults] = await Promise.all([
    USER.find(myQuery).select('_id'),
    ADMIN.find(myQuery).select('_id')
  ]);

  const allParticipants = [...userResults.map(e => e._id), ...adminResults.map(e => e._id)];

  return allParticipants;
};

// Filters products by name and returns their IDs
exports.filterProducts = async query => {
  const myQuery = {
    productName: { $regex: `.*${query}.*`, $options: 'i' },
  };

  const productResults = await PRODUCT.find(myQuery).select('_id');

  return productResults.map(ele => ele._id.toString());
};

// Old version of sendSocketNotification (commented out)
// exports.sendSocketNotification = async payload => {
//   try {
//     const headers = {
//       Authorization: `Bearer ${access_key}`,
//     };
//     await axios.post(`${base_url}/notification/v1/send-socket-notification`, payload, {
//       headers,
//     });
//   } catch (error) {
//     console.error('Error calling common service:', error);
//   }
// };

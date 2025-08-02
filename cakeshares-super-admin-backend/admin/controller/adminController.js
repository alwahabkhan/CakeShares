// Importing necessary constants and helper functions from global and local modules
const { ADMIN, ROLE, PERMISSION, ADMIN_JWT, ADMIN_LOGS } = global;
const { hashPassword, generateToken, comparePassword, decodeToken, filterQuery, pagination, rolesFilter, uploadImages, removeFromS3 } = require('../helper');
const { default: mongoose } = require('mongoose');

module.exports = {
  // Admin Login Function
  login: async (req, res) => {
    const { email, password } = req.body;

    // Find admin by email
    const admin = await ADMIN.findOne({
      email,
    }).select('-updated_at -created_at');

    // Check if admin exists and password is correct
    if (!admin || !comparePassword(password, admin.password)) {
      return res.status(402).json({
        success: false,
        message: 'Email or Password is Incorrect',
      });
    }

    // Check for existing active sessions and delete if found
    const totalSessions = await ADMIN_JWT.countDocuments({
      admin_id: admin._id,
    });

    if (totalSessions > 0) {
      await ADMIN_JWT.deleteOne({ admin_id: admin._id });
    }

    // Generate new JWT token
    const token = generateToken({
      id: admin._id,
      email,
    });

    if (!token) {
      return res.status(500).json({
        code: 500,
        success: false,
        message: 'Error generating token!',
      });
    }

    // Decode and store the token in DB
    const decryptedToken = decodeToken(token);
    await ADMIN_JWT.create({
      admin_id: admin._id,
      token,
      iat: decryptedToken.iat,
      exp: decryptedToken.exp,
    });

    // Return login response
    return res.status(200).json({
      status: true,
      message: 'Logged In Successful!',
      token,
      admin,
    });
  },

  // Admin Logout Function
  logout: async (req, res) => {
    await ADMIN_JWT.deleteOne({
      admin_id: req.admin.id,
    });

    return res.status(200).json({ code: 200, message: 'Admin session updated' });
  },

  // Add a New Admin
  addAdmin: async (req, res) => {
    const { email } = req.body;

    // Check if email is already in use
    let admin = await ADMIN.findOne({ email });

    if (admin) {
      throw new Error('Email address you provided is already in use:409');
    }

    const role = JSON.parse(req.body.roles) || [];

    // Fetch roles and associated permissions
    let roles = await ROLE.find({
      _id: { $in: role?.map(i => new mongoose.Types.ObjectId(i)) },
    });

    let permissions_find_array = roles.map(r => r.permissions.flat()).flat();
    permissions_find_array = permissions_find_array.map(permission => new mongoose.Types.ObjectId(permission));

    let permissions = await PERMISSION.find({
      _id: { $in: permissions_find_array },
    });

    // Prepare admin payload
    req.body.permissions = permissions.map(i => i.can);
    req.body.roles = role;

    let new_admin_request = req.body;

    // Hash the password
    new_admin_request.password = hashPassword(new_admin_request.password);

    // Handle profile image upload if exists
    if (req.file) {
      const currentTime = Date.now();
      const { locations } = await uploadImages(req.file, `Profile/${currentTime}`);
      new_admin_request.profilePicture = locations.profilePicture[0];
    }

    // Save new admin to DB
    await ADMIN.create(new_admin_request);

    return res.status(200).send({
      code: 200,
      message: 'Admin is created Sucessfully!',
      success: true,
    });
  },

  // Delete an Admin
  deleteAdmin: async (req, res) => {
    let id = req.params.id;

    await ADMIN.deleteOne({
      _id: id,
    });

    return res.status(200).send({ code: 200, message: 'Admin is removed' });
  },

  // Force Logout an Admin
  forceLogoutAdmin: async (req, res) => {
    const { id } = req.params;
    const adminJwt = await ADMIN_JWT.findOne({ admin_id: id });

    // Check if already logged out
    if (!adminJwt || adminJwt?.token === '') {
      return res.status(200).json({
        code: 200,
        error: true,
        message: 'This admin is already logged out',
      });
    }

    // Set token to empty
    await ADMIN_JWT.findOneAndUpdate({ admin_id: id }, { $set: { token: '' } });

    return res.status(200).json({
      code: 200,
      error: false,
      message: 'Successfully logged out',
    });
  },

  // Update Admin Details
  updateAdmin: async (req, res) => {
    const { id } = req.params;
    const payload = req.body;
    const counter = await ADMIN.findOne({ _id: id });

    let admin = {};

    if (counter) {
      // Loop through payload and update fields
      Object.keys(payload).forEach(async element => {
        if (element === 'password') {
          payload[element] = hashPassword(payload[element]);
        }
        admin[element] = payload[element];

        // Handle roles update
        if (req?.body?.roles) {
          const role = JSON.parse(req.body.roles) || [];
          admin.roles = role;
        }
      });

      // Handle profile picture update
      if (req.file) {
        const currentTime = Date.now();
        const { locations } = await uploadImages(req.file, `Profile/${currentTime}`);
        await removeFromS3(counter?.profilePicture?.split('.com/')[1]);
        admin.profilePicture = locations.profilePicture[0];
      }
    }

    // Update admin in DB
    await ADMIN.findOneAndUpdate({ _id: id }, { $set: { ...admin } });

    return res.status(200).send({ code: 200, message: 'Admin updated', success: true });
  },

  // Update Admin Banner
  updateAdminBanner: async (req, res) => {
    const { id } = req.params;
    const counter = await ADMIN.findOne({ _id: id });
    let admin = {};

    // Handle banner update
    if (counter && req.file) {
      const currentTime = Date.now();
      const { locations } = await uploadImages(req.file, `Banner/${currentTime}`);
      await removeFromS3(counter?.banner?.split('.com/')[1]);
      admin.banner = locations.banner[0];
    }

    // Save updated banner
    await ADMIN.findOneAndUpdate({ _id: id }, { $set: { ...admin } });

    return res.status(200).send({ code: 200, message: 'Banner updated', result: admin.banner, success: true });
  },

  // Update Admin Password
  updateAdminPassword: async (req, res) => {
    const { id } = req.params;

    // Check if admin exists
    const counter = await ADMIN.findOne({ _id: id });

    if (!counter) {
      return res.status(404).send({ code: 404, message: 'Not Found', success: false });
    }

    // Hash and update new password
    const password = hashPassword(req.body.password.trim());
    await ADMIN.findOneAndUpdate({ _id: id }, { $set: { password } });

    return res.status(200).send({ code: 200, message: 'Admin updated', success: true });
  },

  // Get All Admins with Filters and Pagination
  getAllAdmins: async (req, res) => {
    let { page, itemsPerPage, searchText, startDate, endDate } = filterQuery(req);

    // Convert dates to range format
    let start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    let end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    let query = { $and: [], $or: [] };

    // Filter by date
    if (startDate && endDate) {
      query?.$and.push({ created_at: { $gte: start, $lt: end } });
    }

    // Filter by roles
    if (req.query.filterRoles && req.query.filterRoles !== '') {
      query.$and.push({
        roles: {
          $in: (await rolesFilter(req.query.filterRoles)) ?? [],
        },
      });
    }

    // Search by email
    if (searchText && searchText !== '') {
      query.$or = [{ email: { $regex: '.*' + searchText + '.*', $options: 'i' } }];
    }

    // Clean up query object
    if (!query.$and.length > 0) delete query.$and;
    if (!query.$or.length > 0) delete query.$or;

    // Get total admin count
    let totalItems = await ADMIN.countDocuments(query);

    // If all data requested, override pagination
    if (req.query.getAll === 'true') {
      page = 1;
      itemsPerPage = totalItems;
    }

    // Fetch admins with pagination and role population
    let admins = await ADMIN.find(query)
      .populate({ path: 'roles', model: ROLE, select: 'type' })
      .sort([['created_at', -1]])
      .skip((page - 1) * itemsPerPage)
      .limit(itemsPerPage)
      .lean();

    const allAdminsInDb = await ADMIN.countDocuments();

    // Apply pagination format
    let data = pagination(admins, page, totalItems, itemsPerPage);

    return res.status(200).json({ ...data, allAdminsInDb, code: 200 });
  },

  // Suspend or Unsuspend Admin
  suspendAdmin: async (req, res) => {
    const admin = await ADMIN.findOne({ _id: req.params.id });

    // Toggle suspension status
    admin.is_suspended = !admin.is_suspended;

    // Log the action
    await ADMIN_LOGS.create({
      action: 'Suspension',
      admin_id: admin._id,
      done_by: req.admin._id,
    });

    await admin.save();

    return res.status(200).json({ code: 200, message: 'Successfully Update Suspend Status', status: 200, statusText: 'OK' });
  },

  // Get Current Admin Permissions
  getMyPermissions: async (req, res) => {
    const adminMain = await ADMIN.findById(req.admin._id).select('-password -token').lean();

    const { permissions, ...rest } = adminMain;

    const admin = adminMain;

    // Get admin roles
    const roles = await ROLE.find({ _id: { $in: admin.roles } }).select('_id type permissions');

    // Get unique permissions
    const filterPermissions = [...new Set(roles.map(_ => _.permissions).flat())];

    // Get permission names
    let permissions_comp = await PERMISSION.find({
      _id: { $in: filterPermissions },
    }).select('-_id can');

    permissions_comp = permissions_comp.map(e => e.can);

    const role_type = roles.map(_ => _.type);

    return res.status(200).json({
      code: 200,
      message: 'Permissions fetched successfully',
      ...rest,
      permissions: permissions_comp,
      role_type,
    });
  },
};

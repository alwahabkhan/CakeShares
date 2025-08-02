// Importing global models from global object
const { PERMISSION, ROLE, ADMIN } = global;

// Importing helper functions for filtering and pagination
const { filterQuery, pagination } = require('../helper');

// Importing default roles for role restoration
const defaultRoles = require('../helper/defaultRoles');

module.exports = {
  // Create a new role
  createRole: async (req, res) => {
    const { type, description, permissions } = req.body;

    // Check if role already exists
    const isPresent = await ROLE.findOne({ type });

    if (isPresent) {
      throw new Error('Role exists with this same type:409');
    }

    // Validate request data
    if (!type || !description || !permissions) {
      throw new Error('Data is invalid:400');
    }

    // Fetch matching permissions from DB
    let newPermissions = await PERMISSION.find({
      can: { $in: permissions },
    }).select('_id');

    // Remove duplicates
    newPermissions = [...new Set(newPermissions.map(e => e._id).flat())];

    // Create new role
    await ROLE.create({
      type,
      description,
      permissions: newPermissions,
    });

    // Send success response
    return res.status(200).send({
      code: 200,
      message: 'Role Added Successfully',
      success: true,
      data: newPermissions,
    });
  },

  // Get all roles with filtering, search and pagination
  getAllRoles: async (req, res) => {
    let { endDate, startDate, searchText, itemsPerPage, page } = filterQuery(req);

    const query = { $and: [{}] };

    // Search filter (without special character ?)
    if (searchText && !searchText?.includes('?')) {
      query.$and.push({
        $or: [{ type: { $regex: searchText, $options: 'i' } }, { description: { $regex: searchText, $options: 'i' } }],
      });
    } 
    // Special character (?) is not allowed in search
    else if (searchText?.includes('?')) {
      return res.status(405).json({
        code: 405,
        success: false,
        message: 'Special Characters such as ? is not allowed',
      });
    }

    // Filter by date range
    if (startDate && endDate) {
      let start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      let end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      query.$and.push({ created_at: { $gte: start, $lt: end } });
    }

    // Apply type filter
    if (req.query.filterRoles && req.query.filterRoles !== '') {
      query.$and.push({
        type: { $regex: req.query.filterRoles, $options: 'i' },
      });
    }

    // Count matching documents
    const count = await ROLE.countDocuments(query);

    // If getAll flag is set, fetch all roles in one go
    if (req.query.getAll === 'true') {
      page = 1;
      itemsPerPage = count;
    }

    // Fetch paginated and populated roles
    const roles = await ROLE.find(query)
      .populate({
        path: 'permissions',
        model: PERMISSION,
      })
      .skip((page - 1) * itemsPerPage)
      .limit(itemsPerPage)
      .sort({ createdAt: -1 });

    const allRolesInDb = await ROLE.countDocuments();

    // Send response
    return res.status(200).json({
      code: 200,
      message: 'Roles fetched successfully',
      allRolesInDb,
      ...pagination(roles, page, count, itemsPerPage),
    });
  },

  // Update an existing role
  updateRole: async (req, res) => {
    const { id } = req.params;

    // Get all admins with this role
    const adminWithThisRole = await ADMIN.find({ roles: { $in: id } }).select('_id');

    const { type, description, permissions } = req.body;

    // Check for duplicate type
    const isPresent = await ROLE.find({ type: type });

    if (isPresent.length > 1) {
      throw new Error('Duplicate type not allowed:409');
    }

    // Validate input data
    if (!type && !description && !permissions) {
      res.status(400).json({
        code: 400,
        success: false,
        mmessage: 'Data is invalid',
      });
    }

    // Get new permissions by their `can` values
    let newPermissions = await PERMISSION.find({
      can: { $in: permissions },
    });

    // Extract `can` values to update admins
    const permissionToAddInAdmin = newPermissions.map(e => e.can);

    // Extract _id values to update role
    newPermissions = newPermissions.map(e => e._id).flat();

    // Update each admin's permissions who had this role
    adminWithThisRole.forEach(async _ => {
      await ADMIN.findByIdAndUpdate(_, { $set: { permissions: permissionToAddInAdmin } });
    });

    // Update role with new data
    await ROLE.findByIdAndUpdate(id, {
      type,
      description,
      permissions: newPermissions,
    });

    return res.status(200).json({
      code: 200,
      success: true,
      message: 'Role updated Successfully',
    });
  },

  // Delete a role by ID
  deleteRole: async (req, res) => {
    const { id } = req.params;

    // Delete role document
    const role = await ROLE.findByIdAndDelete(id);

    // If role not found, return error
    if (!role) {
      return res.status(409).json({
        code: 409,
        success: true,
        message: 'Role not found!',
      });
    }

    // Remove role reference from admins
    await ADMIN.updateMany({ roles: id }, { $pull: { roles: id } });

    // Success response
    res.status(200).json({
      code: 200,
      success: true,
      message: 'Role deleted Successfully',
    });
  },

  // Restore a role with default permissions
  restoreRole: async (req, res) => {
    const roleId = req.body.id;

    // Get hardcoded roles
    const hardCodedRoles = defaultRoles();

    // Get role from database
    const dbRole = await ROLE.findOne({ _id: roleId });

    let roleExistPermissions = {};

    // Find matching role from hardcoded roles
    hardCodedRoles?.map(ele => {
      if (ele.type === dbRole?.type) {
        roleExistPermissions = ele;
      }
    });

    // If default version of role doesn't exist
    if (!Object.keys(roleExistPermissions)?.length) {
      res.status(200).json({
        code: 200,
        success: false,
        message: 'Default Role not Exist',
      });
    }

    // Get permissions from DB that match the default role
    const new_permissions = await PERMISSION.find({
      can: { $in: roleExistPermissions.permissions.map(val => val.can) },
    })
      .select('_id can')
      .lean();

    const new_permissions_id = new_permissions.map(({ _id }) => _id?.toString());

    // Update role with restored permissions
    await ROLE.findOneAndUpdate({ _id: roleId }, { $set: { permissions: new_permissions_id } });

    // Return success response
    res.status(200).json({
      code: 200,
      success: true,
      message: 'Role Restored Successfully',
    });
  },
};

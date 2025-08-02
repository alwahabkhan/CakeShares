const { PERMISSION, ROLE, ADMIN } = global; // Destructure models from global scope
const { filterQuery, pagination } = require('../helper'); // Import helper functions

module.exports = {
  // Controller to create a new permission
  createPermission: async (req, res) => {
    const { route, description, can, parent } = req.body;

    // Check for required fields
    if (!can || !route || !description || !parent) {
      throw new Error('Data is invalid:400');
    }

    // Create the permission in the database
    await PERMISSION.create({
      route,
      description,
      can: can.toLowerCase(),
      parent,
    });

    // Send success response
    return res.status(200).send({
      code: 200,
      message: 'Permission Added Successfully',
      success: true,
    });
  },

  // Controller to fetch all permissions with filters and pagination
  getAllPermissions: async (req, res) => {
    let { endDate, itemsPerPage, page, searchText, startDate, filterText } = filterQuery(req);

    // Initialize query with a default $and array
    const query = { $and: [{}] };

    // Add search filters
    if (searchText) {
      query.$and.push({
        $or: [
          { can: { $regex: searchText, $options: 'i' } },
          { route: { $regex: searchText, $options: 'i' } },
          { description: { $regex: searchText, $options: 'i' } },
        ],
      });
    }

    // Add date range filter
    if (startDate && endDate) {
      let start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      let end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      query.$and.push({ created_at: { $gte: start, $lt: end } });
    }

    // Add route filter
    if (filterText) {
      query.$and.push({
        route: { $regex: '.*' + filterText + '.*', $options: 'i' },
      });
    }

    // Count documents that match the query
    const count = await PERMISSION.countDocuments(query);

    // If getAll flag is set, fetch all without pagination
    if (req.query.getAll === 'true') {
      page = 1;
      itemsPerPage = count;
    }

    // If parentOnly flag is set, filter for parent-level permissions
    if (req.query.parentOnly === 'true') {
      page = 1;
      itemsPerPage = count;
      query.$and.push({ parent: { $eq: '$' } });
    }

    // Fetch filtered permissions with pagination
    const permissions = await PERMISSION.find(query)
      .skip((page - 1) * itemsPerPage)
      .limit(itemsPerPage)
      .sort({ createdAt: -1 });

    // Count total permissions in DB (for metadata)
    const allPermissionsInDb = await PERMISSION.countDocuments();

    // Return response with paginated permissions
    return res.status(200).json({
      code: 200,
      message: 'Permissions fetched successfully',
      allPermissionsInDb,
      ...pagination(permissions, page, count, itemsPerPage),
    });
  },

  // Restore default permissions and roles
  restorePermissions: async (req, res) => {
    const defaultPermissions = require('../utils/defaultPermission.json');
    const defaultRoles = require('../utils/defaultRoles');
    const roles = defaultRoles();

    // Remove all existing permissions
    await PERMISSION.deleteMany();

    // Insert default permissions
    await PERMISSION.create(defaultPermissions);

    // Rebuild roles and assign updated permission references
    roles.forEach(async role => {
      let old_role = await ROLE.findOne({ type: role.type });

      let new_permissions = await PERMISSIONS.find({
        can: { $in: role.permissions.map(val => val.can) },
      })
        .select('_id can')
        .lean();

      let new_permissions_id = new_permissions.map(({ _id }) => _id.toString());
      let new_permissions_can = new_permissions.map(({ can }) => can);

      if (old_role) {
        // Update existing role with new permissions
        await ROLE.findOneAndUpdate({ _id: old_role._id }, { $set: { permissions: new_permissions_id } });

        // Update admin users with new permissions
        await ADMIN.updateMany({ roles: { $in: [old_role._id] } }, { $set: { permissions: new_permissions_can } });
      } else {
        // Create new role if not found
        await ROLE.create({ type: role.type, permissions: new_permissions_id });
      }
    });

    // Respond with success
    return res.status(200).json({
      code: 200,
      message: 'permissions reseted successfully',
    });
  },

  // Delete a permission by ID
  deletePermission: async (req, res) => {
    const { id } = req.params;

    // Delete the permission
    await PERMISSION.findByIdAndDelete(id);

    // Remove permission reference from roles
    await ROLE.updateMany(
      {
        permissions: { $in: [id] },
      },
      { $pull: { permissions: id } },
    );

    // Send response
    return res.status(200).json({
      code: 200,
      message: 'Permission deleted successfully',
    });
  },

  // Update a permission by ID
  updatePermission: async (req, res) => {
    const { id } = req.params;
    const { route, description, can, parent } = req.body;

    // Validate required fields
    if (!can || !route || !description || !parent) {
      return res.status(400).json({
        code: 400,
        message: 'Invalid data!',
      });
    }

    // Update the permission document
    await PERMISSION.findByIdAndUpdate(id, {
      $set: { route, description, can, parent },
    });

    // Return success response
    return res.status(200).json({
      code: 200,
      message: 'Permission Updated Successfully',
    });
  },
};

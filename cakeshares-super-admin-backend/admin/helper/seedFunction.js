const { hashPassword } = require('./index');
const { PERMISSION, ROLE, ADMIN } = global;
const mongoose = require('mongoose');

// Default admin credentials
const first_admin_email = 'admin@cakeshares.com';
const first_admin_password = '1@2.comM';

// Function to seed roles and permissions
async function seedRoles(cond) {
  try {
    // Import default permissions and roles
    const defaultPermissions = require('./defaultPermission.json');
    const defaultRoles = require('./defaultRoles');

    const roles = defaultRoles();

    // Get existing permissions from the database
    const oldPerms = await PERMISSION.find({});

    console.log('before');

    // Loop through each default permission
    for (const perm of defaultPermissions) {
      // Check if permission already exists
      const isPermissionExists = oldPerms.find(oldPerm => oldPerm.can === perm.can);
      if (!isPermissionExists) {
        // Create permission if it doesn't exist
        await PERMISSION.create(perm);
      } else {
        // Update permission if it already exists
        await PERMISSION.findByIdAndUpdate(isPermissionExists._id, perm);
      }
    }

    // Create or update roles
    await Promise.all(
      roles.map(async role => {
        // Check if role already exists
        const old_role = await ROLE.findOne({ type: role.type });

        // Find permissions for current role
        const new_permissions = await PERMISSION.find({
          can: { $in: role.permissions.map(val => val.can) },
        })
          .select('_id can')
          .lean();

        const new_permissions_id = new_permissions.map(permission => permission._id);

        if (old_role) {
          // Update existing role's permissions
          await ROLE.findOneAndUpdate({ _id: old_role._id }, { $set: { permissions: new_permissions_id } });
        } else {
          // Create a new role with permissions
          await ROLE.create({ type: role.type, permissions: new_permissions_id });
        }
      }),
    );

    // If cond is falsy, update all existing admins' permissions
    if (!cond) {
      const admins = await ADMIN.find({});

      if (admins?.length > 0) {
        await Promise.all(
          admins?.map(async admin => {
            // Find SUPER_ADMIN role
            const role = await ROLE.findOne({ type: 'SUPER_ADMIN' })
              .populate({
                path: 'permissions',
                model: PERMISSION,
              })
              .lean();

            // Get permissions from SUPER_ADMIN role
            const new_permissions = await PERMISSION.find({
              can: { $in: role.permissions.map(val => val.can) },
            })
              .select('_id can')
              .lean();

            // Update admin with new permissions
            await ADMIN.findByIdAndUpdate(admin?._id?.toString(), {
              $set: { permissions: new_permissions.map(val => val.can) },
            });
          }),
        );
      }
    }

    console.log('Roles and permissions updated successfully.');
    
    // Create the first admin
    createFirstAdmin();
    return true;
  } catch (error) {
    console.error('Error seeding default roles:', error);
    return false;
  }
}

// Function to create the first admin
async function createFirstAdmin() {
  const EMAIL = first_admin_email;
  const PASSWORD = first_admin_password;
  const ADMIN_ROLE = 'SUPER_ADMIN';

  try {
    // Check if any admin already exists
    const existingAdmin = await ADMIN.findOne();

    if (existingAdmin) {
      console.log('Admin already exists. Skipping creation.');
      return;
    }

    // Hash the admin's password
    const hashedPassword = hashPassword(PASSWORD);

    // Get roles with type SUPER_ADMIN
    const roles = await ROLE.find({ type: ADMIN_ROLE });

    // Flatten the permissions array
    let permissions_find_array = roles.map(r => r.permissions.flat()).flat();

    // Convert permissions to ObjectIds
    permissions_find_array = permissions_find_array.map(permission => new mongoose.Types.ObjectId(permission));

    // Fetch the permission details
    let permissions = await PERMISSION.find({
      _id: { $in: permissions_find_array },
    });

    // Get only 'can' property from permissions
    permissions = permissions.map(i => i.can);

    // Create the admin with role and permissions
    const adminCreated = await ADMIN.create({
      fullName: 'Super Admin',
      email: EMAIL,
      permissions,
      roles: [roles[0]._id],
      password: hashedPassword,
    });

    console.log('Admin created with this email', adminCreated.email);
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

// Export the seed and admin creation functions
module.exports = {
  seedRoles,
  createFirstAdmin,
};

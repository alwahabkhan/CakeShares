const {
  USER,
  ROLE,
  PERMISSION,
  USER_JWT,
  BANK,
  INHERITANCE,
  WALLET,
  INVESTMENT,
  PRODUCT,
} = global;
const mongoose = require('mongoose');
const {
  filterUserQuery,
  pagination,
  hashPassword,
  comparePassword,
  generateToken,
  decryptToken,
  uploadImages,
  parseJSON,
  createNotification,
  removeFromS3,
  createCustomerInStripeWhenSignUp,
  generateUsername,
} = require('../helper');
const { google_login_api_key } = require('../config');
const axios = require('axios');

module.exports = {
  // Controller to get all users with filtering, searching, and pagination
  getAllUsers: async (req, res) => {
    // Get query parameters with extra filtering applied
    let {
      page,
      itemsPerPage,
      startDate,
      endDate,
      searchText,
      type,
      kycLevel,
      status,
      accType,
    } = {
      ...req.query,
      ...filterUserQuery(req),
    };

    const query = { $and: [] };

    // Apply filters based on query parameters
    if (type) query.$and.push({ type });
    if (kycLevel) query.$and.push({ kycLevel: +kycLevel });
    if (status) query.$and.push({ status });
    if (accType) query.$and.push({ sellerType: accType });

    // Apply date range filter
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query?.$and.push({ created_at: { $gte: start, $lt: end } });
    }

    // Search text filter
    searchText =
      searchText && searchText !== 'undefined' && searchText !== 'null'
        ? searchText
        : '';
    query.$and.push({
      $or: [
        { fullName: { $regex: new RegExp(searchText, 'i') } },
        { username: { $regex: new RegExp(searchText, 'i') } },
        { email: { $regex: new RegExp(searchText, 'i') } },
      ],
    });

    // Count total users matching the query
    const totalUsers = await USER.countDocuments(query).exec();

    // Perform aggregation with multiple lookups and calculated fields
    const users = await USER.aggregate([
      { $match: query },
      { $lookup: { from: 'bank', localField: 'bank', foreignField: '_id', as: 'bankDetails' } },
      { $lookup: { from: 'inheritance', localField: '_id', foreignField: 'userId', as: 'inheritances' } },
      { $lookup: { from: 'product', localField: '_id', foreignField: 'userId', as: 'userProducts' } },
      { $lookup: { from: 'wallet', localField: '_id', foreignField: 'userId', as: 'wallet' } },
      {
        $lookup: {
          from: 'request-payment',
          let: { userId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [{ $eq: ['$userId', '$$userId'] }, { $eq: ['$status', 'pending'] }],
                },
              },
            },
            { $limit: 1 },
          ],
          as: 'requestPaymentWallet',
        },
      },
      { $lookup: { from: 'investment', localField: '_id', foreignField: 'userId', as: 'investment' } },
      { $lookup: { from: 'product', localField: 'investment.product', foreignField: '_id', as: 'productForCat' } },
      { $lookup: { from: 'category', localField: 'productForCat.investmentType', foreignField: '_id', as: 'buyerCategories' } },
      { $lookup: { from: 'category', localField: 'userProducts.investmentType', foreignField: '_id', as: 'sellerCategories' } },

      // Add calculated fields
      {
        $addFields: {
          totalProducts: {
            $cond: { if: { $eq: ['$type', 'Seller'] }, then: { $size: '$userProducts' }, else: null },
          },
          totalAssets: {
            $cond: {
              if: { $eq: ['$type', 'Buyer'] },
              then: { $size: { $setUnion: ['$investment.product'] } },
              else: null,
            },
          },
          totalInvestmentAmount: { $sum: '$investment.investmentAmount' },
          totalRevenue: {
            $cond: {
              if: { $eq: ['$type', 'Seller'] },
              then: { $sum: '$userProducts.valueRaised' },
              else: null,
            },
          },
          uniqueBuyerCategories: {
            $reduce: {
              input: '$buyerCategories',
              initialValue: [],
              in: {
                $concatArrays: [
                  '$$value',
                  {
                    $cond: {
                      if: { $in: ['$$this._id', '$$value._id'] },
                      then: [],
                      else: [{ _id: '$$this._id', name: '$$this.name', icon: '$$this.icon' }],
                    },
                  },
                ],
              },
            },
          },
          uniqueSellerCategories: {
            $reduce: {
              input: '$sellerCategories',
              initialValue: [],
              in: {
                $concatArrays: [
                  '$$value',
                  {
                    $cond: {
                      if: { $in: ['$$this._id', '$$value._id'] },
                      then: [],
                      else: [{ _id: '$$this._id', name: '$$this.name', icon: '$$this.icon' }],
                    },
                  },
                ],
              },
            },
          },
        },
      },

      // Project specific fields for final output
      {
        $project: {
          username: 1,
          email: 1,
          profilePicture: 1,
          fullName: 1,
          country: 1,
          dob: 1,
          kycLevel: 1,
          type: 1,
          sellerType: 1,
          isIndividualSeller: 1,
          totalAssets: 1,
          totalRevenue: 1,
          totalInvestmentAmount: 1,
          bank: { $arrayElemAt: ['$bankDetails', 0] },
          inheritances: 1,
          isVerified: 1,
          registrationStatus: 1,
          totalProducts: 1,
          status: 1,
          verificationStatus: 1,
          isKycRequested: 1,
          kycRequestLevel: 1,
          wallet: { $toString: { $arrayElemAt: ['$wallet.totalAmount', 0] } },
          requestPaymentWallet: {
            amount: { $toString: { $arrayElemAt: ['$requestPaymentWallet.amount', 0] } },
            paymentProofDocument: { $arrayElemAt: ['$requestPaymentWallet.paymentProofDocument', 0] },
            status: { $arrayElemAt: ['$requestPaymentWallet.status', 0] },
          },
          uniqueBuyerCategories: 1,
          uniqueSellerCategories: 1,
          created_at: 1,
          updated_at: 1,
        },
      },
      { $sort: { updated_at: -1 } },
      { $skip: (page - 1) * itemsPerPage },
      { $limit: itemsPerPage },
    ]).exec();

    // Count total users in DB (not filtered)
    const allUsersinDb = await USER.countDocuments();

    // Final response with pagination
    return res.status(200).json({
      success: true,
      message: 'Users Retrieved Successfully!',
      allUsersinDb,
      ...pagination(users, +page, totalUsers, +itemsPerPage),
    });
  },
  // Register a new user
  registration: async (req, res) => {
    const { bankInfo, inheritanceInfo, ...userData } = req.body;
    const { type, sellerType } = req.body;

    // Check if user with same username or email already exists
    const existingUser = await USER.findOne({
      $or: [
        { username: { $regex: `^${userData.username}$`, $options: 'i' } },
        { email: { $regex: new RegExp(`^${userData.email.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i') } },
      ],
    }).exec();

    if (existingUser) {
      const error = existingUser.username.toLowerCase() === userData.username.toLowerCase()
        ? 'Username is Already Taken!' : 'Email is Already Registered!';
      return res.status(400).json({ success: false, message: error });
    }

    // Check if bank details already exist
    if (bankInfo) {
      const parsedBankInfo = parseJSON(bankInfo);

      const duplicateBank = await BANK.findOne({
        $or: [
          { iban: parsedBankInfo.iban },
          { swiftBicNumber: parsedBankInfo.swiftBicNumber },
          // { userId: parsedBankInfo.userId } // Optional: if userId should be unique
        ],
      });

      if (duplicateBank) {
        if (duplicateBank.iban === parsedBankInfo.iban) {
          return res.status(400).json({ success: false, message: 'IBAN is already registered.' });
        } else if (duplicateBank.swiftBicNumber === parsedBankInfo.swiftBicNumber) {
          return res.status(400).json({ success: false, message: 'SWIFT/BIC number is already registered!' });
        }
      }
    }

    // Hash the password before saving
    const hashedPassword = hashPassword(userData.password);

    // Determine the role based on type and sellerType
    let roleToFind;
    if (type === 'Buyer') {
      roleToFind = 'BUYER';
      userData.isVerified = true;
      userData.status = 'Active';
      userData.verificationStatus = 'approved';
    } else if (type === 'Seller' && sellerType === 'Individual') {
      roleToFind = 'INDIVIDUAL_SELLER';
    } else if (type === 'Seller' && sellerType === 'Company') {
      roleToFind = 'COMPANY_SELLER';
    }

    const role = await ROLE.findOne({ type: roleToFind }).select('_id');

    // Upload profile picture if provided
    if (req.file) {
      const currentTime = Date.now();
      const { locations } = await uploadImages(req.file, `Registration/${currentTime}`);
      userData.profilePicture = locations.profilePicture[0];
    }

    let bank, inheritanceArray;

    // Create Bank object if info is provided
    if (bankInfo) {
      const parsedBankInfo = parseJSON(bankInfo);
      bank = new BANK(parsedBankInfo);
    } else {
      bank = new BANK({});
    }

    // Create the user document
    const user = new USER({
      ...userData,
      role: role ? role._id : null,
      password: hashedPassword,
      dob: userData.dob ? new Date(userData.dob) : null,
    });

    // Optionally create Stripe customer
    // const stripeCustomer = await createCustomerInStripeWhenSignUp(userData.email, userData.fullName);
    // user.stripeCustomerId = stripeCustomer.id;

    if (bank) {
      user.bank = bank._id;
    }

    // Parse and create inheritance documents
    if (inheritanceInfo) {
      const parsedInheritanceInfo = parseJSON(inheritanceInfo);
      inheritanceArray = parsedInheritanceInfo.map(info => new INHERITANCE({ userId: user._id, ...info }));
    }

    // Save user and related data
    await user.save();
    if (bank) await bank.save();
    if (inheritanceArray && inheritanceArray.length > 0) {
      for (const inheritance of inheritanceArray) {
        await inheritance.save();
      }
    }

    // Create wallet for user
    await WALLET.create({ userId: user?._id });

    // Notify admins about new user
    const notificationData = {
      actionType: 'user_created',
      title: 'New User Account Created!',
      message: [`A new user account has been created for ${user.username}.`],
    };

    await createNotification([], notificationData, ['SUPER_ADMIN'], {
      adminNotification: true,
    });

    return res.status(200).json({ success: true, message: 'User Registered Successfully!' });
  },

  // Update existing user details
  updateUser: async (req, res) => {
    const { id } = req.params;
    const { bankInfo, inheritanceInfo, ...userData } = req.body;

    // Check for duplicate username or email (excluding current user)
    const existingUser = await USER.findOne({
      $or: [{ username: userData.username }, { email: userData.email }],
      $and: [{ _id: { $ne: id } }],
    });

    if (existingUser) {
      const error = existingUser.username === userData.username
        ? 'Username is Already Taken.' : 'Email is Already Registered.';
      return res.status(400).json({ success: false, message: error });
    }

    const user = await USER.findById(id);
    let bankId;

    // Update or create new bank details
    if (bankInfo) {
      const parsedBankInfo = parseJSON(bankInfo);

      if (parsedBankInfo._id) {
        const duplicateBank = await BANK.findOne({
          $or: [
            { iban: { $eq: parsedBankInfo.iban, $ne: '' } },
            { swiftBicNumber: { $eq: parsedBankInfo.swiftBicNumber, $ne: '' } },
            { userId: { $eq: parsedBankInfo.userId, $ne: '' } },
          ],
          _id: { $ne: parsedBankInfo._id },
        });

        if (duplicateBank) {
          if (duplicateBank.iban === parsedBankInfo.iban) {
            return res.status(400).json({ success: false, message: 'IBAN is already registered.' });
          } else if (duplicateBank.swiftBicNumber === parsedBankInfo.swiftBicNumber) {
            return res.status(400).json({ success: false, message: 'SWIFT/BIC number is already registered.' });
          } else if (duplicateBank.userId === parsedBankInfo.userId) {
            return res.status(400).json({ success: false, message: 'User ID is already associated with a bank account.' });
          }
        }

        await BANK.findByIdAndUpdate(parsedBankInfo._id, { ...parsedBankInfo });
      } else {
        const { _id, ...remainingInfo } = parsedBankInfo;
        const bank = new BANK(remainingInfo);
        await bank.save();
        bankId = bank._id;
      }

      userData.bank = bankId;
    }

    // Convert DOB string to Date object
    if (userData.dob) {
      userData.dob = new Date(userData.dob);
    }

    // Update or create inheritance entries
    if (inheritanceInfo && inheritanceInfo.length > 0) {
      const parsedInheritanceInfo = parseJSON(inheritanceInfo);
      for (const inheritance of parsedInheritanceInfo) {
        if (inheritance._id) {
          await INHERITANCE.findByIdAndUpdate(inheritance._id, { ...inheritance }, { upsert: true });
        } else {
          const newInheritance = new INHERITANCE({ userId: id, ...inheritance });
          await newInheritance.save();
        }
      }
    }

    // Update profile picture if provided
    if (req.file) {
      const currentTime = Date.now();
      const { locations } = await uploadImages(req.file, `Registration/${currentTime}`);
      await removeFromS3(user?.profilePicture?.split('.com/')[1]);
      userData.profilePicture = locations.profilePicture[0];
    }

    // Notify if unsuspending user
    if (user?.status === 'Suspended') {
      const notificationData = {
        actionType: 'user_unsuspended',
        title: 'User Unsuspended!',
        message: [`${user?.fullName || user?.username} has been Unsuspended.`],
      };

      await createNotification([], notificationData, ['SUPER_ADMIN'], {
        adminNotification: true,
      });
    }

    await USER.findByIdAndUpdate(id, { ...userData });

    return res.status(200).json({ success: true, message: 'User Updated Successfully!' });
  },

  // Update existing bank details
  updateBankDetails: async (req, res) => {
    const { id } = req.params;
    const bankDetails = req.body;

    // Check if IBAN or Swift is already used by another bank
    const isDuplicateBank = await BANK.findOne({
      $or: [
        { iban: { $eq: bankDetails.iban } },
        { swiftBicNumber: { $eq: bankDetails.swiftBicNumber } },
        // { userId: { $eq: bankDetails.userId } }
      ],
      _id: { $ne: id },
    });

    if (isDuplicateBank) {
      if (isDuplicateBank.iban === bankDetails.iban) {
        return res.status(400).json({ success: false, message: 'IBAN is already registered.' });
      } else if (isDuplicateBank.swiftBicNumber === bankDetails.swiftBicNumber) {
        return res.status(400).json({ success: false, message: 'SWIFT/BIC number is already registered.' });
      } else if (isDuplicateBank.userId === bankDetails.userId) {
        return res.status(400).json({ success: false, message: 'User ID is already associated with a bank account.' });
      }
    }

    await BANK.findByIdAndUpdate(id, { $set: bankDetails });

    return res.status(200).json({
      success: true,
      message: 'Bank Information Updated Successfully!',
    });
  },

  // Update specific chunk of user info (picture, bank, inheritance, or personal)
  updateChunkInfo: async (req, res) => {
    const { id } = req.params;
    const { type, info } = req.body;

    const user = await USER.findById(id);

    // Update profile picture
    if (req.files && type === 'picture') {
      const currentTime = Date.now();
      let { locations } = await uploadImages(req.files, `Registeration/${currentTime}`);
      await removeFromS3(user?.profilePicture?.split('.com/')[1]);
      const fieldName = Object.keys(locations)[0];
      await USER.findByIdAndUpdate(id, { $set: { [fieldName]: locations[fieldName][0] } });
      return res.status(200).json({ success: true, message: 'Image Updated Successfully!' });
    }

    // Update bank or inheritance or personal info
    if (type === 'bank') {
      await BANK.findByIdAndUpdate(id, { ...info });
    } else if (type === 'inheritance') {
      if (id) {
        await INHERITANCE.findByIdAndUpdate(id, { ...info }, { upsert: true });
      } else {
        if (!info?.userId) {
          return res.status(400).json({ success: false, message: 'Missing userId for Inheritance Creation!' });
        }
        await INHERITANCE.create({ ...info });
      }
    } else if (type === 'personal') {
      await USER.findByIdAndUpdate(id, { ...info, dob: new Date(info?.dob) });
    }

    return res.status(200).json({ success: true, message: 'User Data Updated Successfully!' });
  },

 updatePassword: async (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;

  // Find user by ID and only select password field
  const user = await USER.findById(id).select('password');

  // Return error if user not found
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not Found!' });
  }

  // Compare the current password with stored hashed password
  const isPasswordCorrect = comparePassword(currentPassword, user?.password);

  // If password doesn't match, return an error
  if (!isPasswordCorrect) {
    return res.status(403).json({ success: false, message: 'Current Password is Incorrect!' });
  }

  // Hash the new password
  const hashedPassword = hashPassword(newPassword);

  // Update the user's password in DB
  await USER.findByIdAndUpdate(id, { $set: { password: hashedPassword } });

  // Send success response
  return res.status(200).json({ success: true, message: 'Password Updated Successfully!' });
},

login: async (req, res) => {
  const { username, password, type, sellerType } = req.body;

  // Check if user type is provided
  if (!type) {
    return res.status(400).json({ success: false, message: 'User Type is Required!' });
  }

  // Build query to find user by username (case-insensitive)
  const query = { username: { $regex: `^${username.toLowerCase()}$`, $options: 'i' } };

  // Add type condition based on request
  if (type === 'Buyer') {
    query.type = 'Buyer';
  } else if (type === 'Seller') {
    query.type = 'Seller';
  }

  // Find the user in DB
  const isUser = await USER.findOne(query);

  // If user not found or password doesn't match, return error
  if (!isUser || !comparePassword(password, isUser.password)) {
    return res.status(401).json({ success: false, message: 'Incorrect Username or Password' });
  }

  // Generate auth token and decrypt it to get iat & exp
  const token = generateToken({
    id: isUser?._id,
    username: isUser?.username,
  });
  const decryptedToken = decryptToken(token);

  // Store or update token in USER_JWT collection
  await USER_JWT.findOneAndUpdate(
    { user_id: isUser?._id },
    {
      user_id: isUser._id,
      token,
      iat: decryptedToken.iat,
      exp: decryptedToken.exp,
    },
    { upsert: true },
  );

  // Get role and permissions
  const role = await ROLE.findOne({ _id: isUser.role }).select('-_id type permissions');
  const filterPermissions = [...new Set(role.permissions?.map(_ => _).flat())];
  const permissions = await PERMISSION.find({ _id: { $in: filterPermissions } })
    .select('-_id can')
    .lean()
    .then(permissions => permissions.map(item => `/${item.can}`));

  // Return login success response with token and permissions
  return res.status(200).json({
    success: true,
    message: 'Logged In Successfully!',
    type: isUser?.type,
    isIndividualSeller: isUser?.isIndividualSeller,
    isVerified: isUser?.isVerified,
    token,
    permissions,
  });
},

googleLogin: async (req, res) => {
  const { access_token, type, sellerType, action } = req.body;

  // Fetch user info from Google using access token
  const response = await axios.get(google_login_api_key, {
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  });

  const googleUser = response?.data;

  // If token is invalid or Google API fails
  if (!googleUser) {
    return res.status(400).json({ success: false, message: 'Invalid Google token' });
  }

  // Check if user already exists
  let isUser = await USER.findOne({ email: googleUser.email });
  let message;

  if (action === 'Login') {
    // Handle login flow
    if (!isUser || isUser.type !== type) {
      return res.status(400).json({ success: false, message: 'User not found. Please register first.' });
    }
    message = 'Logged In Successfully!';
  } else if (action === 'Register') {
    // Handle registration flow
    if (isUser) {
      return res.status(400).json({ success: false, message: 'Account already exists with this Google account.' });
    }

    // Determine role based on user type
    let roleToFind;
    if (type === 'Buyer') {
      roleToFind = 'BUYER';
    } else if (type === 'Seller' && sellerType === 'Individual') {
      roleToFind = 'INDIVIDUAL_SELLER';
    } else if (type === 'Seller' && sellerType === 'Company') {
      roleToFind = 'COMPANY_SELLER';
    }

    const role = await ROLE.findOne({ type: roleToFind }).select('_id');

    // Create a new user with Google info
    const hashedPassword = hashPassword(googleUser.sub);
    isUser = new USER({
      username: await generateUsername(googleUser.email),
      email: googleUser.email,
      fullName: googleUser.name,
      type,
      password: hashedPassword,
      profilePicture: googleUser.picture,
      isVerified: type === 'Buyer',
      status: type === 'Buyer' ? 'Active' : 'Pending',
      verificationStatus: type === 'Buyer' ? 'approved' : 'pending',
      role: role ? role._id : null,
      ...(sellerType && { sellerType }),
    });

    await isUser.save();
    message = 'Signed Up Successfully!';
  }

  // Generate JWT token
  const token = generateToken({
    id: isUser?._id,
    username: isUser?.username,
  });
  const decryptedToken = decryptToken(token);

  // Save JWT to DB
  await USER_JWT.findOneAndUpdate(
    { user_id: isUser?._id },
    {
      user_id: isUser._id,
      token,
      iat: decryptedToken.iat,
      exp: decryptedToken.exp,
    },
    { upsert: true },
  );

  // Get role and permissions
  const role = await ROLE.findOne({ _id: isUser.role }).select('-_id type permissions');
  const filterPermissions = [...new Set(role.permissions?.map(_ => _).flat())];
  const permissions = await PERMISSION.find({ _id: { $in: filterPermissions } })
    .select('-_id can')
    .lean()
    .then(permissions => permissions.map(item => `/${item.can}`));

  // Return success response
  return res.status(200).json({
    success: true,
    message,
    type: isUser?.type,
    isIndividualSeller: isUser?.isIndividualSeller,
    isVerified: isUser?.isVerified,
    token,
    permissions,
  });
},

logout: async (req, res) => {
  // Delete user's JWT entry from DB
  await USER_JWT.deleteOne({
    user_id: req.user._id,
  });

  // Return logout success response
  return res.status(200).json({ code: 200, message: 'Logged Out Successfully!' });
},

me: async (req, res) => {
  const userData = req.user.toObject(); // Get logged-in user data

  let permissions = [];
  let role_type = '';

  // Fetch roles and extract permissions
  const role = await ROLE.find({ _id: { $in: userData.role } }).select('-_id type permissions');
  const filterPermissions = [...new Set(role.map(_ => _.permissions).flat())];

  // Determine permissions based on verification status
  if (userData?.isVerified) {
    permissions = await PERMISSION.find({ _id: { $in: filterPermissions } })
      .select('-_id can')
      .lean()
      .then(permissions => permissions.map(item => `/${item.can}`));
    role_type = role.map(_ => _.type);
  } else {
    // Fallback permissions based on user type
    if (userData?.type !== 'Buyer') permissions = ['/dashboard.nav'];
    else permissions = ['/buyer.nav'];
  }

  // Fetch user along with bank, inheritance, and wallet details using aggregation
  let user = await USER.aggregate([
    { $match: { _id: userData?._id } },
    {
      $lookup: {
        from: 'bank',
        localField: 'bank',
        foreignField: '_id',
        as: 'bankDetails',
      },
    },
    {
      $lookup: {
        from: 'inheritance',
        localField: '_id',
        foreignField: 'userId',
        as: 'inheritances',
      },
    },
    {
      $lookup: {
        from: 'wallet',
        localField: '_id',
        foreignField: 'userId',
        as: 'wallet',
      },
    },
    {
      $project: {
        fullDocument: '$$ROOT',
        bank: { $arrayElemAt: ['$bankDetails', 0] },
        inheritances: 1,
        wallet: {
          $toString: { $arrayElemAt: ['$wallet.totalAmount', 0] },
        },
      },
    },
    {
      $replaceRoot: {
        newRoot: {
          $mergeObjects: ['$fullDocument', { bank: '$bank', inheritances: '$inheritances', wallet: '$wallet' }],
        },
      },
    },
    {
      $unset: 'bankDetails',
    },
  ]).exec();

  user = user[0];
  delete user.password; // Remove password from response

  return res.status(200).json({
    success: true,
    message: 'User Fetched Successfully!',
    roleType: role_type,
    permissions,
    approved: user.isVerified,
    type: user?.type,
    user,
  });
},

deleteInheritance: async (req, res) => {
  const { id } = req.params; // Get inheritance ID from route params

  // Delete the inheritance record
  await INHERITANCE.findByIdAndDelete(id);

  return res.status(200).json({ success: true, message: 'Inheritance Deleted Successfully!' });
},

deleteUser: async (req, res) => {
  const { id } = req.params;

  const user = await USER.findById(id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not Found!' });
  }

  // Restrict deletion if Buyer has made investments
  if (user?.type === 'Buyer') {
    const investment = await INVESTMENT.findOne({ userId: id });
    if (investment) {
      return res.status(400).json({ success: false, message: "User has made investments. Can't be deleted" });
    }
  }
  // Restrict deletion if Seller has products
  else if (user?.type === 'Seller') {
    const product = await PRODUCT.findOne({ userId: id });
    if (product) {
      return res.status(400).json({ success: false, message: "User has products. Can't be deleted" });
    }
  }

  // Delete associated records
  await INHERITANCE.deleteMany({ userId: id });
  await BANK.findByIdAndDelete(user.bank);
  await USER.findByIdAndDelete(id);

  return res.status(200).json({ success: true, message: 'User and Related Records Deleted Successfully!' });
},

getSingleUser: async (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(404).json({ success: false, message: 'User Id is Missing!' });

  const isUserExist = await USER.findOne({ _id: id });
  if (!isUserExist) {
    return res.status(404).json({ success: false, message: 'User not found!' });
  }

  const userId = new mongoose.Types.ObjectId(id);

  // Aggregation pipeline to gather user and related data
  const results = await USER.aggregate([
    { $match: { _id: userId } },
    {
      $lookup: {
        from: 'product',
        localField: '_id',
        foreignField: 'userId',
        as: 'userProducts',
      },
    },
    {
      $addFields: {
        totalProjects: { $size: '$userProducts' },
      },
    },
    {
      $project: {
        fullName: 1,
        username: 1,
        email: 1,
        profilePicture: 1,
        bannerImage: 1,
        sellerType: 1,
        created_at: 1,
        type: 1,
        isVerified: 1,
        totalProjects: 1,
        userProducts: 1,
      },
    },
    {
      $facet: {
        user: [{ $project: { userProducts: 0 } }, { $limit: 1 }],
        otherProducts: [
          { $unwind: '$userProducts' },
          { $replaceRoot: { newRoot: '$userProducts' } },
          {
            $match: {
              userId,
              isVerified: true,
              deadline: { $gte: new Date() },
              $expr: { $lt: ['$valueRaised', '$assetValue'] },
            },
          },
          {
            $lookup: {
              from: 'category',
              localField: 'investmentType',
              foreignField: '_id',
              as: 'investmentTypeDoc',
            },
          },
          {
            $addFields: {
              investmentType: { $arrayElemAt: ['$investmentTypeDoc', 0] },
            },
          },
          { $project: { investmentTypeDoc: 0 } },
        ],
        topCategories: [
          { $unwind: '$userProducts' },
          { $replaceRoot: { newRoot: '$userProducts' } },
          { $match: { userId } },
          {
            $lookup: {
              from: 'category',
              localField: 'investmentType',
              foreignField: '_id',
              as: 'investmentTypeDoc',
            },
          },
          {
            $addFields: {
              category: {
                name: { $arrayElemAt: ['$investmentTypeDoc.name', 0] },
                icon: { $arrayElemAt: ['$investmentTypeDoc.icon', 0] },
              },
            },
          },
          {
            $project: {
              category: {
                name: 1,
                icon: 1,
              },
              userId: 1,
              productId: 1,
            },
          },
        ],
        fullyFundedProducts: [
          { $unwind: '$userProducts' },
          { $replaceRoot: { newRoot: '$userProducts' } },
          {
            $lookup: {
              from: 'category',
              localField: 'investmentType',
              foreignField: '_id',
              as: 'investmentTypeDoc',
            },
          },
          {
            $match: {
              $expr: { $eq: ['$valueRaised', '$assetValue'] },
              isVerified: true,
            },
          },
          {
            $addFields: {
              investmentType: { $arrayElemAt: ['$investmentTypeDoc', 0] },
            },
          },
          { $project: { investmentTypeDoc: 0 } },
        ],
      },
    },
  ]);

  // Extract and deduplicate user categories
  let userCategories = [...new Map(results[0].topCategories?.map(ele => [ele?.category?.name, { name: ele?.category?.name, icon: ele?.category?.icon || '' }])).values()];

  const user = results[0].user[0];
  const otherProducts = results[0].otherProducts;
  const fullyFundedProducts = results[0].fullyFundedProducts;

  return res.status(200).json({
    success: true,
    message: 'User Retrieved Successfully!',
    user,
    otherProducts,
    userCategories,
    fullyFundedProducts,
  });
},

createBank: async (req, res) => {
  const { id } = req.params;
  const bankInfo = req.body;

  let user = await USER.findOne({ _id: id });

  if (!user) return res.status(404).json({ success: false, message: 'User Not Found!' });

  // If user already has bank info, update it; else, create new bank record
  if (user?.bank) {
    await BANK.findOneAndUpdate({ _id: user?.bank?._id }, { $set: { ...bankInfo } });
  } else {
    const newBank = await BANK.create(bankInfo);
    user.bank = newBank?._id;
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: 'Bank Details Updated Successfully!',
  });
},

deactivateUserAccount: async (req, res) => {
  const { id } = req.params;

  let user = await USER.findById(id);

  // Check if user exists and is not pending
  if (!user || user?.status === 'Pending') return res.status(404).json({ success: false, message: 'User Not Found or not active!' });

  // Update status to Deactive
  await USER.findByIdAndUpdate(id, { $set: { status: 'Deactive' } });

  return res.status(200).json({
    success: true,
    message: 'User Deactivated!',
  });
},
};
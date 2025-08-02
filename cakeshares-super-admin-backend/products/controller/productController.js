// Importing necessary modules and functions
const { PRODUCT, USER, ADMIN, PRODUCT_ADVERTISEMENT, CATEGORY, INVESTMENT, PRODUCT_EDIT_REQUEST } = global;
const { uploadImages, filterUserQuery, pagination, productFilter, adminFilter, userFilter, investmentTypeFilter, parseJSON, filterQuery, filterAdvancedSearchQuery, createNotification, removeFromS3 } = require('../helper');
const { isInWishlist } = require('../controller/wishlistController.js');
const mongoose = require('mongoose');
const { Types: { ObjectId: { createFromHexString }, } } = require('mongoose');
const excelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

module.exports = {
  // Fetch all products with filters, pagination, and sorting
  getAllProductsSuper: async (req, res) => {
    let { page, itemsPerPage, startDate, endDate, searchText, section, status, accType, kycLevel } = {
      ...req.query,
      ...filterUserQuery(req), // Apply user filters from the helper function
    };

    const query = {
      $and: [], // Initialize an array for query conditions
    };

    // Filter products by 'funded' status
    if (status === 'funded') {
      query.$and.push({ $expr: { $eq: ['$valueRaised', '$assetValue'] } });
    } else if (status) {
      query.$and.push({
        verificationStatus: status, // Add verification status filter
      });
    }

    // Filter by KYC level if provided
    if (kycLevel) {
      query.$and.push({
        kycLevel,
      });
    }

    // Filter by account type (Individual or Company)
    if (accType) {
      if (accType === 'Individual' || accType === 'Company') {
        query.$and.push({
          userId: {
            $in: (await userFilter(accType)) ?? [], // Filter users by account type
          },
        });
      } else {
        const excludeTypes = ['Individual', 'Company'];
        const excludedUserIds = await USER.find({ sellerType: { $in: excludeTypes } })
          .select('_id')
          .lean();
        query.$and.push({
          userId: {
            $nin: excludedUserIds.map(user => user._id), // Exclude specific user types
          },
        });
      }
    }

    // Filter by creation date range if provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Set the start time to midnight
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set the end time to just before midnight
      query.$and.push({ created_at: { $gte: start, $lt: end } }); // Filter by created date
    }

    // Apply search text filter for product name or user ID
    searchText = searchText && searchText !== 'undefined' && searchText !== 'null' ? searchText : '';
    query.$and.push({
      $or: [
        { productName: { $regex: new RegExp(searchText, 'i') } }, // Match product name
        {
          userId: {
            $in: (await adminFilter(searchText)) ?? [], // Match admin users based on search text
          },
        },
        {
          userId: {
            $in: (await userFilter(searchText)) ?? [], // Match regular users based on search text
          },
        },
      ],
    });

    // Aggregation pipeline to fetch products with various lookups and transformations
    const pipeline = [
      { $match: query }, // Match products based on the query
      {
        $lookup: {
          from: 'user',
          localField: 'userId',
          foreignField: '_id',
          as: 'users',
        },
      },
      {
        $lookup: {
          from: 'category', // Lookup for category data
          localField: 'investmentType',
          foreignField: '_id',
          as: 'category',
        },
      },
      {
        $lookup: {
          from: 'product_advertisement', // Lookup for advertisement data
          let: { productId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [{ $eq: ['$product', '$$productId'] }, { $gt: ['$endTime', new Date()] }], // Filter advertisements that are still active
                },
              },
            },
            {
              $addFields: {
                daysLeft: {
                  $floor: {
                    $divide: [{ $subtract: ['$endTime', new Date()] }, 1000 * 60 * 60 * 24], // Calculate remaining days of advertisement
                  },
                },
              },
            },
          ],
          as: 'advertisement',
        },
      },
      {
        $addFields: {
          isAdvertised: {
            $cond: {
              if: { $gt: [{ $size: '$advertisement' }, 0] }, // Check if the product is advertised
              then: true,
              else: false,
            },
          },
          remainingAdvertisementDays: {
            $cond: {
              if: { $gt: [{ $size: '$advertisement' }, 0] }, // If advertised, get the remaining days
              then: { $arrayElemAt: ['$advertisement.daysLeft', 0] },
              else: null,
            },
          },
        },
      },
      {
        $project: {
          // Select fields to include in the response
          productName: 1,
          investmentType: 1,
          address: 1,
          deadline: 1,
          kycLevel: 1,
          description: 1,
          investmentReason: 1,
          media: 1,
          amenities: 1,
          minimumBackers: 1,
          maximumBackers: 1,
          currentBackers: 1,
          assetValue: 1,
          minimumInvestment: 1,
          isInfiniteBackers: 1,
          isAdvertised: 1,
          remainingAdvertisementDays: 1,
          editRequestDeclineReason: 1,
          declineReason: 1,
          valueRaised: 1,
          isVerified: 1,
          isProductRequest: 1,
          verificationStatus: 1,
          updated_at: 1,
          mapCheck: 1,
          returnRatio: 1,
          annualCost: 1,
          investmentType: { $arrayElemAt: ['$category', 0] },
          userId: {
            $arrayElemAt: [
              {
                $map: {
                  input: '$users',
                  in: {
                    fullName: '$$this.fullName',
                    isVerified: '$$this.isVerified',
                    sellerType: '$$this.sellerType',
                    _id: '$$this._id',
                  },
                },
              },
              0,
            ],
          },
          created_at: 1,
        },
      },
      { $sort: { updated_at: -1 } }, // Sort by the most recent update
      { $skip: (page - 1) * itemsPerPage }, // Skip items based on the current page
      { $limit: itemsPerPage }, // Limit the number of items to be returned
    ];

    // Execute the aggregation pipeline and count the total items
    const [items, totalItems] = await Promise.all([PRODUCT.aggregate(pipeline).exec(), PRODUCT.countDocuments(query).exec()]);

    // Count all products in the database
    const allProductsInDb = await PRODUCT.countDocuments();

    return res.status(200).json({
      success: true,
      message: `${section} Retrieved Successfully!`,
      allProductsInDb, // Return the total number of products
      ...pagination(items, page, totalItems, itemsPerPage), // Return paginated results
    });
  },

  // Create a new product
  createProduct: async (req, res) => {
    // Destructure the media and productData from the request body
    const { media, ...productData } = req.body;
    const isUser = req.isUser; // Check if the user is a regular user

    const id = req.owner?._id; // Get the owner ID

    // Check if the product already exists
    const existingProduct = await PRODUCT.findOne({
      userId: { $ne: id },
      productName: {
        $regex: `^${req?.body?.productName}$`,
        $options: 'i',
      },
    });

    // If the product exists, return an error
    if (existingProduct) {
      return res.status(400).json({
        message: 'Product already exist',
      });
    }

    // Parse amenities and address details if provided
    if (productData.amenities) {
      productData.amenities = parseJSON(productData.amenities);
    }
    if (productData.addressDetails) productData.addressDetails = parseJSON(productData.addressDetails);

    // If there are uploaded files, handle image uploads
    if (req.files && req.files.length > 0) {
      const currentTime = Date.now();
      const { locations } = await uploadImages(req.files, `Product/${currentTime}`);
      const finalArray = Object.values(locations).map(item => item[0]);
      productData.media = finalArray; // Store image URLs in the media field
    }

    // Create the product in the database
    await PRODUCT.create({ ...productData, isVerified: !isUser ? true : false, verificationStatus: !isUser ? 'approved' : 'pending' });

    // Prepare the notification data
    const notificationData = {
      actionType: 'product_created',
      title: 'New Product Created',
      message: [`A new product named "${productData.productName}" has been created by ${req?.owner?.fullName || req.owner?.username}.`],
    };

    // Send notification to admin
    await createNotification([], notificationData, ['SUPER_ADMIN'], {
      adminNotification: true,
    });

    // Return success response
    return res.status(201).json({ success: true, message: 'Product Created Successfully!' });
  },

// Function to retrieve all products based on various filters
getAllProducts: async (req, res) => {
  const id = req.user?._id;

  // Destructuring query parameters and applying filterUserQuery function
  let { page, itemsPerPage, type, kyc, startDate, searchText, endDate } = {
    ...req.query,
    ...filterUserQuery(req),
  };

  // Initial query to fetch products by userId
  const query = {
    $and: [{ userId: id }],
  };

  // Conditional filters based on product type
  if (type) {
    if (type === 'new') {
      query.$and.push({ isVerified: false, verificationStatus: 'pending' });
    } else if (type === 'funded') {
      query.$and.push({ $expr: { $eq: ['$valueRaised', '$assetValue'] } });
    } else if (type === 'active') {
      query.$and.push({ isVerified: true, $expr: { $ne: ['$valueRaised', '$assetValue'] } });
    } else if (type === 'rejected') {
      query.$and.push({ isVerified: false, verificationStatus: 'rejected' });
    }
  }

  // Filter products by KYC level if provided
  if (kyc && kyc !== 'all') {
    query.$and.push({ kycLevel: +kyc });
  }

  // Search filter based on product name and investment type
  if (searchText && searchText !== '') {
    query.$and.push({
      $or: [
        { productName: { $regex: new RegExp(searchText, 'i') } },
        {
          investmentType: {
            $in: (await investmentTypeFilter(searchText)) ?? [],
          },
        },
      ],
    });
  }

  // Date filter to fetch products created between startDate and endDate
  if (startDate && endDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    query.$and.push({ created_at: { $gte: start, $lt: end } });
  }

  // Fetch total count of products matching the query
  const totalProducts = await PRODUCT.countDocuments(query).exec();

  // Aggregate query to fetch product details with related information
  const products = await PRODUCT.aggregate([
    {
      $match: query, // Match products based on the query
    },
    {
      $lookup: { // Lookup user information based on userId
        from: 'user',
        localField: 'userId',
        foreignField: '_id',
        as: 'users',
      },
    },
    {
      $lookup: { // Lookup category information based on investmentType
        from: 'category',
        localField: 'investmentType',
        foreignField: '_id',
        as: 'category',
      },
    },
    {
      $lookup: { // Lookup advertisement details for each product
        from: 'product_advertisement',
        let: { productId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [{ $eq: ['$product', '$$productId'] }, { $gt: ['$endTime', new Date()] }],
              },
            },
          },
          {
            $addFields: { // Calculate days left for the advertisement
              daysLeft: {
                $floor: {
                  $divide: [{ $subtract: ['$endTime', new Date()] }, 1000 * 60 * 60 * 24],
                },
              },
            },
          },
        ],
        as: 'advertisement',
      },
    },
    {
      $addFields: { // Add fields to indicate whether product is advertised and remaining advertisement days
        isAdvertised: {
          $cond: {
            if: { $gt: [{ $size: '$advertisement' }, 0] },
            then: true,
            else: false,
          },
        },
        remainingAdvertisementDays: {
          $cond: {
            if: { $gt: [{ $size: '$advertisement' }, 0] },
            then: { $arrayElemAt: ['$advertisement.daysLeft', 0] },
            else: null,
          },
        },
      },
    },
    {
      $project: { // Project the necessary fields for the response
        userId: 1,
        productName: 1,
        investmentType: 1,
        address: 1,
        deadline: 1,
        kycLevel: 1,
        description: 1,
        investmentReason: 1,
        media: 1,
        amenities: 1,
        minimumBackers: 1,
        maximumBackers: 1,
        currentBackers: 1,
        assetValue: 1,
        minimumInvestment: 1,
        isInfiniteBackers: 1,
        isAdvertised: 1,
        remainingAdvertisementDays: 1,
        valueRaised: 1,
        isVerified: 1,
        verificationStatus: 1,
        isProductRequest: 1,
        declineReason: 1,
        editRequestDeclineReason: 1,
        mapCheck: 1,
        annualCost: 1,
        returnRatio: 1,
        endTime: '$advertisement.endTime',
        updated_at: 1,
        investmentType: { $arrayElemAt: ['$category', 0] },
        users: {
          $arrayElemAt: [
            {
              $map: {
                input: '$users',
                in: {
                  fullName: '$$this.fullName',
                  sellerType: '$$this.sellerType',
                  isIndividualSeller: '$$this.isIndividualSeller',
                },
              },
            },
            0,
          ],
        },
        created_at: 1,
      },
    },
    { $sort: { updated_at: -1 } }, // Sort by latest update
    { $skip: (page - 1) * itemsPerPage }, // Pagination: Skip previous pages
    { $limit: itemsPerPage }, // Limit to itemsPerPage results
  ]);

  // Return the response with the products and pagination info
  return res.status(200).json({
    success: true,
    message: 'Products Retrieved Successfully!',
    ...pagination(products, page, totalProducts, itemsPerPage),
  });
},

// Function to retrieve ongoing products with their categories
getOngoingProducts: async (req, res) => {
  const id = req.user?._id;

  // Initial query to fetch ongoing products by userId
  const query = {
    $and: [{ userId: id }],
  };

  // Fetch distinct investment types for the products
  const uniqueInvestmentTypes = await PRODUCT.distinct('investmentType', query);

  // Find categories based on the unique investment types
  const Categories = await CATEGORY.find({ _id: { $in: uniqueInvestmentTypes } })
    .select('name icon -_id')
    .lean();

  // Fetch total count of ongoing products
  const totalProductsCount = await PRODUCT.countDocuments(query).exec();
  const totalProducts = totalProductsCount > 0 ? totalProductsCount : 0;

  // Return the response with ongoing products count and categories
  return res.status(200).json({
    success: true,
    totalOngoingProducts: totalProducts,
    productCategories: Categories,
  });
},

// Function to update an existing product
updateProduct: async (req, res) => {
  const isUser = req.isUser;
  const { id } = req.params;
  const { media, amenities, ...productData } = req.body;

  // Check if product exists
  const p = await PRODUCT.findById(id);
  if (!p) {
    return res.status(404).json({ success: false, message: 'Product Id is missing or Invalid!' });
  }

  // Prevent editing of invested products
  if (p.valueRaised > 0) {
    return res.status(400).json({ success: false, message: "Invested Products Can't be Edited!" });
  }

  // Check if product has an active advertisement
  const currentDate = new Date();
  const advertisement = await PRODUCT_ADVERTISEMENT.findOne({ product: id, endTime: { $gt: currentDate } });

  // Check for duplicate product name
  const existingProduct = await PRODUCT.findOne({
    _id: { $ne: id },
    productName: {
      $regex: `^${req?.body?.productName}$`,
      $options: 'i',
    },
  });

  // Return error if product already exists
  if (existingProduct) {
    return res.status(400).json({
      message: 'Product already exist',
    });
  }

  // Process media files if provided
  let mediaArray;
  if (media) mediaArray = media ? parseJSON(media) : [];

  // Handle file uploads
  if (req.files && req.files.length > 0) {
    const currentTime = Date.now();
    const { locations } = await uploadImages(req.files, `Product/${currentTime}`);
    const pictureArray = Object.values(locations).map(item => item[0]);

    // Update media array with new file locations
    for (const [index, file] of req.files.entries()) {
      const match = file.fieldname.match(/\[(\d+)\]/);
      if (match) {
        const arrayIndex = parseInt(match[1], 10);
        await removeFromS3(mediaArray[arrayIndex]?.split('.com/')[1]);
        mediaArray[arrayIndex] = pictureArray[index];
      }
    }
  }

  // Check if the product is advertised and can't be updated if rejected
  if (productData.verificationStatus === 'rejected' && advertisement) {
    return res.status(400).json({ success: false, message: 'Adevtised Product not able to remove!' });
  }

  // Update product media if provided
  if (media) productData.media = mediaArray;

  // Update amenities if provided
  if (amenities && !!amenities.length) {
    productData.amenities = parseJSON(amenities);
  }

  let product = null;

  // Handle address details and update or create product edit request
  if (productData.addressDetails) productData.addressDetails = parseJSON(productData.addressDetails);
  if ((!p?.valueRaised > 0 && p?.verificationStatus === 'pending') || !req.isUser) {
    product = await PRODUCT.findByIdAndUpdate(id, { ...productData });
  } else {
    await PRODUCT_EDIT_REQUEST.findOneAndUpdate({ productId: id }, { ...productData, userId: p.userId, isInfiniteBackers: productData?.isInfiniteBackers }, { upsert: true, new: true });
    product = await PRODUCT.findByIdAndUpdate(id, { isProductRequest: true });
    return res.status(200).json({ success: true, message: 'Product Update Request Completed Successfully!' });
  }

  // Create notification for product approval
  const notificationData = {
    actionType: 'product_approved',
    title: 'Product Approved!',
    message: [`Your product "${p.productName}" has been approved successfully.`],
  };

  // Send notification to the user
  await createNotification([product.userId], notificationData, [], {
    sellerNotification: true,
  });

  // Return success response
  return res.status(200).json({ success: true, message: 'Product Updated Successfully!' });
},


deleteProduct: async (req, res) => {
  const { id } = req.params; // Extract product ID from request params
  const isProductExists = await PRODUCT.findOne({ _id: id }); // Check if the product exists in the database

  if (!isProductExists) { // If product does not exist, return error
    return res.status(404).json({ success: false, message: 'Product Id is Missing or Invalid!' });
  }

  if (isProductExists.valueRaised > 0) { // If the product has raised funds, it cannot be deleted
    throw new Error('Product is not able to delete please make sure all investors money is safe:403');
  }

  const currentDate = new Date(); // Get the current date and time
  const advertisement = await PRODUCT_ADVERTISEMENT.findOne({ product: id, endTime: { $gt: currentDate } }); // Check if the product is still advertised

  if (advertisement) { // If the product is advertised, it cannot be deleted
    return res.status(400).json({ success: false, message: 'This is advertised not able to delete!' });
  }

  // Deleting the product from the database
  await PRODUCT.findByIdAndDelete(id);

  const notificationData = {
    actionType: 'product_deleted', // Define the type of notification action
    title: 'Product Deleted!', // Notification title
    message: [`Your product "${isProductExists.productName}" has been successfully deleted.`], // Message content
  };

  // Send notification to the product owner
  await createNotification([isProductExists.userId], notificationData, [], {
    sellerNotification: true,
  });

  return res.status(200).json({ success: true, message: 'Product Deleted Successfully!' }); // Return success response
},

rejectProduct: async (req, res) => {
  const { id } = req.params; // Extract product ID from request params
  const { declineReason } = req.body; // Extract the decline reason from the request body
  const isProductExists = await PRODUCT.findOne({ _id: id }); // Check if the product exists

  if (!isProductExists) { // If product does not exist, return error
    return res.status(404).json({ success: false, message: 'Product Id is Missing or Invalid!' });
  }

  // Update product verification status to rejected
  await PRODUCT.findByIdAndUpdate(id, { $set: { verificationStatus: 'rejected', declineReason: declineReason || '', isVerified: false } });

  const notificationData = {
    actionType: 'product_rejected', // Define the type of notification action
    title: 'Product Rejected!', // Notification title
    message: [`Your product "${isProductExists.productName}" has been rejected. Reason: ${declineReason}`], // Message content
  };

  // Send rejection notification to the product owner
  await createNotification([isProductExists.userId], notificationData, [], {
    sellerNotification: true,
  });

  return res.status(200).json({ success: true, message: 'Product Rejected Successfully!' }); // Return success response
},

getSingleProduct: async (req, res) => {
  const { id } = req.params; // Extract product ID from request params
  if (!id) { // If ID is missing, return error
    return res.status(404).json({ success: false, message: 'Product Id is Missing!' });
  }

  let product = await PRODUCT.findById(id)
    .select('-addressDetails -minimumBackers -currentBackers -isVerified -verificationStatus -isProductRequest -created_at -updated_at -declineReason -mapCheck')
    .populate([ // Populate associated user and investment type data
      { path: 'userId', model: USER, select: 'fullName profilePicture sellerType email type username' },
      { path: 'investmentType', model: CATEGORY, select: 'name -_id' },
    ]);

  if (!product.userId) { // If product is associated with an admin, adjust the response accordingly
    product = await PRODUCT.findById(id)
      .populate({
        path: 'userId',
        model: ADMIN,
        select: 'fullName profilePicture email',
      })
      .lean();
    product.userId.isAdmin = true; // Mark the user as admin
  }

  if (!product) { // If product is not found, return error
    return res.status(404).json({ success: false, message: 'Product not found!' });
  }

  const data = { product, otherProducts: [] }; // Prepare response data
  if (product?.userId) { // If product has a userId, fetch other products from the same user
    const otherProducts = await PRODUCT.find({
      _id: { $ne: product._id },
      isVerified: true,
      deadline: { $gte: new Date() },
      $expr: { $lt: ['$valueRaised', '$assetValue'] },
      userId: product.userId._id,
    })
      .select('_id productName media currentBackers valueRaised assetValue')
      .populate({ path: 'investmentType', model: CATEGORY, select: 'name -_id' });

    data.otherProducts = otherProducts; // Add the other products to the response data
  }

  return res.status(200).json({ success: true, message: 'Product Retrieved Successfully!', data }); // Return success response with product data
},

getAllProductsForHomePage: async (req, res) => {
  let { page, itemsPerPage, category, userID } = { ...req.query, ...filterQuery(req) }; // Extract query parameters and apply filters
  let query = {
    $and: [
      { $expr: { $lt: ['$valueRaised', '$assetValue'] } },
      { isVerified: true },
      {
        $or: [{ $expr: { $lt: ['$currentBackers', '$maximumBackers'] } }, { $and: [{ maximumBackers: null }, { isInfiniteBackers: true }] }], // Ensure the product is not oversubscribed
      },
      { verificationStatus: { $nin: ['rejected', 'pending'] } }, // Ensure the product is neither rejected nor pending
      { deadline: { $gte: new Date() } }, // Ensure the product has a future deadline
    ],
    $or: [], // Placeholder for additional OR queries
  };

  // Add category filter if provided
  if (category && category !== '' && category !== null && category !== undefined) {
    query.$and.push({ investmentType: createFromHexString(category) });
  }

  if (!query.$and.length > 0) {
    delete query.$and; // Remove empty $and condition
  }
  if (!query.$or.length > 0) {
    delete query.$or; // Remove empty $or condition
  }

  const userId = req.user?._id || null; // Get user ID from request if available

  let totalItems = await PRODUCT.countDocuments(query); // Get the total number of products matching the query

  // Define aggregation pipeline for fetching advertisement data
  const advertisementLookup = {
    $lookup: {
      from: 'product_advertisement',
      let: { productId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [{ $eq: ['$product', '$$productId'] }, { $gt: ['$endTime', new Date()] }],
            },
          },
        },
        { $sort: { endTime: -1 } },
        { $limit: 1 },
      ],
      as: 'advertisement',
    },
  };

  const projectStage = {
    $project: {
      productName: 1,
      minimumBackers: 1,
      maximumBackers: 1,
      currentBackers: 1,
      media: 1,
      assetValue: 1,
      minimumInvestment: 1,
      valueRaised: 1,
      'investmentType.name': { $arrayElemAt: ['$category.name', 0] }, // Extract category name from investment type
    },
  };

  // Perform aggregation to fetch products with advertisement data
  const products = await PRODUCT.aggregate([
    { $match: query },
    {
      $lookup: {
        from: 'user',
        localField: 'userId',
        foreignField: '_id',
        as: 'userInfo',
      },
    },
    {
      $match: {
        $or: [{ 'userInfo.status': 'Active' }, { 'userInfo.status': { $exists: false } }], // Ensure user is active or status doesn't exist
      },
    },
    {
      $lookup: { from: 'category', localField: 'investmentType', foreignField: '_id', as: 'category' },
    },
    {
      $facet: {
        popularProducts: [advertisementLookup, { $match: { 'advertisement.0': { $exists: false } } }, projectStage, { $skip: (page - 1) * itemsPerPage }, { $limit: itemsPerPage }],
        totalPopularProducts: [advertisementLookup, { $match: { 'advertisement.0': { $exists: false } } }, { $count: 'count' }],
        advertisedProducts: [advertisementLookup, { $match: { 'advertisement.0': { $exists: true } } }, projectStage, { $skip: (page - 1) * itemsPerPage }, { $limit: itemsPerPage }],
        totalAdvertisedProducts: [advertisementLookup, { $match: { 'advertisement.0': { $exists: true } } }, { $count: 'count' }],
      },
    },
  ]);

  // Handle side panel data (e.g., price range and unique countries)
  let sidePipeline;
  sidePipeline = await PRODUCT.aggregate([
    {
      $facet: {
        priceStats: [
          {
            $group: {
              _id: null,
              maxPrice: { $max: '$assetValue' },
              minPrice: { $min: '$assetValue' },
            },
          },
          {
            $project: {
              _id: 0,
              maxPrice: 1,
              minPrice: 1,
            },
          },
        ],
        uniqueCountries: [
          {
            $group: {
              _id: null,
              uniqueCountries: { $addToSet: '$addressDetails.country' },
            },
          },
          {
            $project: {
              _id: 0,
              uniqueCountries: 1,
            },
          },
        ],
      },
    },
  ]);

  const totalPopularProducts = products[0].totalPopularProducts[0]?.count || 0; // Get the count of popular products
  const totalAdvertisedProducts = products[0].totalAdvertisedProducts[0]?.count || 0; // Get the count of advertised products

  const popularProducts = pagination(products[0].popularProducts, page, totalPopularProducts, itemsPerPage); // Apply pagination
  const advertisedProducts = pagination(products[0].advertisedProducts, page, totalAdvertisedProducts, itemsPerPage); // Apply pagination
  // Attach wishlist only if user is logged in
  const popularWithWishlist = await addWishlistStatus(popularProducts.items, userID);
  const advertisedWithWishlist = await addWishlistStatus(advertisedProducts.items, userID);

  // Return final response with data
  return res.status(200).json({
    popularProducts: { items: popularWithWishlist },
    advertisedProducts: { items: advertisedWithWishlist },
    priceRange: sidePipeline[0]?.priceStats?.[0],
    countries: sidePipeline[0]?.uniqueCountries?.[0]?.uniqueCountries,
    code: 200,
    success: true,
  });
},

  // Controller method to get all assets for a user
  getAllAssets: async (req, res) => {
    const user = req.user;
    let { page, itemsPerPage, searchText, getAll } = filterQuery(req);

    // Base query structure
    let query = {
      $and: [{ userId: user._id }],
      $or: [],
    };

    // Add filter for product search
    query.$and.push({
      $or: [
        {
          product: {
            $in: (await productFilter(searchText)) ?? [],
          },
        },
      ],
    });

    // Clean up empty $and and $or queries
    if (!query.$and.length > 0) {
      delete query.$and;
    }
    if (!query.$or.length > 0) {
      delete query.$or;
    }

    // Aggregate to get the total number of unique products for the user
    let totalItems = await INVESTMENT.aggregate([
      {
        $match: {
          userId: user._id,
        },
      },
      {
        $group: {
          _id: {
            userId: '$userId',
            product: '$product',
          },
        },
      },
      {
        $count: 'totalItems',
      },
    ]).exec();

    // Extract totalItems from aggregation result
    totalItems = totalItems.length > 0 ? totalItems[0].totalItems : 0;

    // If "getAll" is true, return all data in one page
    if (getAll === true) {
      page = 1;
      itemsPerPage = totalItems;
    }

    // Main aggregation pipeline for fetching investment products
    let products = await INVESTMENT.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            userId: '$userId',
            product: '$product',
          },
          totalAmount: {
            $sum: '$investmentAmount',
          },
          totalShares: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'product',
          localField: '_id.product',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'user',
          localField: 'product.userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $lookup: {
          from: 'category',
          localField: 'product.investmentType',
          foreignField: '_id',
          as: 'category',
        },
      },
      {
        $addFields: {
          category: {
            name: { $arrayElemAt: ['$category.name', 0] },
            icon: { $arrayElemAt: ['$category.icon', 0] },
          },
          userId: '$_id.userId',
          productId: '$_id.product',
        },
      },
      {
        $project: {
          _id: 0,
          'user.fullName': 1,
          'user.profilePicture': 1,
          'user._id': 1,
          'user.username': 1,
          'user.email': 1,
          'product.productName': 1,
          'product._id': 1,
          'product.userId': 1,
          totalAmount: 1,
          totalShares: 1,
          category: {
            $arrayElemAt: [
              {
                $map: {
                  input: '$category',
                  as: 'cat',
                  in: {
                    name: '$$cat.name',
                    icon: '$$cat.icon',
                  },
                },
              },
              0,
            ],
          },
        },
      },
      { $skip: (page - 1) * itemsPerPage },
      { $limit: itemsPerPage },
    ]).exec();

    // Extract unique categories from result
    let myCategories = [...new Map(products?.map(ele => [ele?.category?.name, { name: ele?.category?.name, icon: ele?.category?.icon || '' }])).values()];

    // Prepare paginated response
    let data = pagination(products, page, totalItems, itemsPerPage, getAll);

    return res.status(200).json({
      ...data,
      myCategories,
      code: 200,
      success: true,
    });
  },

  // Controller method for advanced product search
  searchProducts: async (req, res) => {
    let { page, itemsPerPage, getAll, ...filters } = filterAdvancedSearchQuery(req);

    // Query base with eligibility and verification filters
    let query = {
      $and: [
        { $expr: { $lt: ['$valueRaised', '$assetValue'] } },
        { isVerified: true },
        {
          $or: [{ $expr: { $lt: ['$currentBackers', '$maximumBackers'] } }, { $and: [{ maximumBackers: null }, { isInfiniteBackers: true }] }],
        },
        { verificationStatus: { $nin: ['rejected', 'pending'] } },
        { deadline: { $gte: new Date() } },
      ],
      $or: [],
    };

    // Add search filters
    if (filters.searchText) {
      query.$and.push({
        $or: [
          { productName: { $regex: filters.searchText, $options: 'i' } },
          { address: { $regex: filters.searchText, $options: 'i' } },
          { description: { $regex: filters.searchText, $options: 'i' } },
          { amenities: { $regex: filters.searchText, $options: 'i' } },
          { investmentReason: { $regex: filters.searchText, $options: 'i' } },
        ],
      });
    }

    // Add investment type filter
    if (filters.investmentType) {
      query.$and.push({ investmentType: new mongoose.Types.ObjectId(filters.investmentType) });
    }

    // Add KYC level filter
    if (filters.kycLevel) {
      query.$and.push({ kycLevel: filters.kycLevel });
    }

    // Add minimum investment volume filter
    if (filters.minInvestmentVolume !== undefined && filters.minInvestmentVolume !== '') {
      query.$and.push({
        assetValue: {
          $gte: filters.minInvestmentVolume,
        },
      });
    } else {
      query.$and.push({
        assetValue: {
          $gte: Number.NEGATIVE_INFINITY,
        },
      });
    }

    // Add maximum investment volume filter
    if (filters.maxInvestmentVolume !== undefined && filters.maxInvestmentVolume !== '') {
      query.$and.push({
        assetValue: {
          $lte: filters.maxInvestmentVolume,
        },
      });
    } else {
      query.$and.push({
        assetValue: {
          $lte: Number.POSITIVE_INFINITY,
        },
      });
    }

    // Other optional filters
    if (filters.valueRaised) {
      query.$and.push({ valueRaised: { $gte: filters.valueRaised } });
    }
    if (filters.maxAnnualCost) {
      query.$and.push({ annualCost: { $lte: filters.maxAnnualCost } });
    }
    if (filters.minimumBackers) {
      query.$and.push({ minimumBackers: { $gte: filters.minimumBackers } });
    }
    if (filters.country) {
      query.$and.push({ 'addressDetails.country': filters.country });
    }

    // Filter by days left until deadline
    if (filters.daysLeft) {
      const endDate = new Date(Date.now() + filters.daysLeft * 24 * 60 * 60 * 1000);
      endDate.setUTCHours(0, 0, 0, 0);
      query.$and.push({ deadline: { $eq: endDate } });
    }

    // Remove empty $and or $or if any
    if (!query.$and.length > 0) {
      delete query.$and;
    }
    if (!query.$or.length > 0) {
      delete query.$or;
    }

    // Get total matching products
    let totalItems = await PRODUCT.countDocuments(query);

    // Handle 'getAll' pagination
    if (getAll === true) {
      page = 1;
      itemsPerPage = totalItems;
    }

    // Aggregation pipeline for filtering and formatting
    let pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'user',
          localField: 'userId',
          foreignField: '_id',
          as: 'userInfo',
        },
      },
      {
        $match: {
          $or: [{ 'userInfo.status': 'Active' }, { 'userInfo.status': { $exists: false } }],
        },
      },
      { $lookup: { from: 'category', localField: 'investmentType', foreignField: '_id', as: 'investmentType' } },
      { $lookup: { from: 'user', localField: 'userId', foreignField: '_id', as: 'userInfo' } },
      {
        $addFields: {
          fundingRatio: { $multiply: [{ $divide: ['$valueRaised', '$assetValue'] }, 100] },
        },
      },
      {
        $project: {
          _id: 1,
          productName: 1,
          media: 1,
          valueRaised: 1,
          assetValue: 1,
          deadline: 1,
          maximumBackers: 1,
          annualCost: 1,
          minimumInvestment: 1,
          returnRatio: 1,
          currentBackers: 1,
          investmentType: 1,
          kycLevel: 1,
          fundingRatio: 1,
          userInfo: {
            _id: 1,
            isIndividualSeller: 1,
          },
          investmentType: {
            $arrayElemAt: ['$investmentType.name', 0],
          },
        },
      },
    ];

    // Add product type filter (private/public)
    if (filters.type !== '' && filters.type !== undefined && filters.type !== 'undefined') {
      pipeline.push({
        $match: filters.type === 'private'
          ? { 'userInfo.isIndividualSeller': true }
          : { $or: [{ 'userInfo.isIndividualSeller': { $exists: false } }, { 'userInfo.isIndividualSeller': false }] },
      });
    }

    // Pagination
    pipeline.push({ $skip: (page - 1) * itemsPerPage }, { $limit: itemsPerPage });

    let products = await PRODUCT.aggregate(pipeline);

    // Fetch sidebar data if on first page
    let sidePipeline;
    if (page === 1) {
      sidePipeline = await PRODUCT.aggregate([
        {
          $facet: {
            priceStats: [
              {
                $group: {
                  _id: null,
                  maxPrice: { $max: '$assetValue' },
                  minPrice: { $min: '$assetValue' },
                },
              },
              {
                $project: {
                  _id: 0,
                  maxPrice: 1,
                  minPrice: 1,
                },
              },
            ],
            uniqueCountries: [
              {
                $group: {
                  _id: null,
                  uniqueCountries: { $addToSet: '$addressDetails.country' },
                },
              },
              {
                $project: {
                  _id: 0,
                  uniqueCountries: 1,
                },
              },
            ],
          },
        },
      ]);
    }

    let data = pagination(products, page, totalItems, itemsPerPage, getAll);

    return res.status(200).json({
      ...data,
      code: 200,
      success: true,
      ...(page === 1
        ? {
          priceStats: sidePipeline[0]?.priceStats?.[0],
          uniqueCountries: sidePipeline[0]?.uniqueCountries?.[0]?.uniqueCountries,
        }
        : {}),
    });
  },


  downloadStatement: async (req, res) => {
    const { endDate, startDate, productId } = req.body;
    const id = req.user?._id;
    let statement;
  
    // Convert start and end dates to beginning and end of the day
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
  
    // If productId is provided, fetch investment records for that specific product
    if (productId) {
      const query = {
        product: productId,
        created_at: { $gte: start, $lt: end },
      };
  
      // Fetch matching investments and populate product details
      statement = await INVESTMENT.find(query).populate({ path: 'product', model: PRODUCT, select: 'productName assetValue' }).lean();
    } else {
      // If productId is not provided, fetch all products by user and their corresponding investments using aggregation
      const pipeline = [
        {
          $match: {
            userId: id,
          },
        },
        {
          $lookup: {
            from: 'investment',
            let: { productId: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [{ $eq: ['$product', '$$productId'] }, { $gte: ['$created_at', start] }, { $lt: ['$created_at', end] }],
                  },
                },
              },
              {
                $lookup: {
                  from: 'product',
                  localField: 'product',
                  foreignField: '_id',
                  as: 'productDetails',
                },
              },
              {
                $unwind: '$productDetails',
              },
              {
                $project: {
                  _id: 0,
                  productName: '$productDetails.productName',
                  assetValue: '$productDetails.assetValue',
                  investmentAmount: '$investmentAmount',
                },
              },
            ],
            as: 'investments',
          },
        },
        {
          $unwind: '$investments',
        },
        {
          $replaceRoot: { newRoot: '$investments' },
        },
      ];
  
      // Execute aggregation pipeline
      statement = await PRODUCT.aggregate(pipeline);
    }
  
    if (statement) {
      const tempDir = path.join(__dirname, 'temp');
  
      // Create 'temp' directory if it doesn't exist
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir);
      }
  
      // Initialize Excel workbook and worksheet
      const workbook = new excelJS.Workbook();
      const worksheet = workbook.addWorksheet('Investments');
      worksheet.columns = [
        { header: 'S no.', key: 's_no', width: 10 },
        { header: 'Product Name', key: 'productName', width: 30 },
        { header: 'Investment Amount', key: 'investmentAmount', width: 20 },
        { header: 'Asset Value', key: 'assetValue', width: 20 },
      ];
  
      // Populate worksheet with investment data
      let counter = 1;
      statement.forEach(investment => {
        investment.s_no = counter;
        investment.productName = investment?.product?.productName || investment?.productName;
        worksheet.addRow(investment);
        counter++;
      });
  
      // Make header row bold
      worksheet.getRow(1).eachCell(cell => {
        cell.font = { bold: true };
      });
  
      // Write workbook to file
      const filePath = path.join(__dirname, 'temp', 'statement.xlsx');
      await workbook.xlsx.writeFile(filePath);
  
      // Set headers for file download
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=statement.xlsx');
  
      // Stream file to response and delete it after sending
      const filestream = fs.createReadStream(filePath);
      filestream.pipe(res);
  
      filestream.on('end', () => {
        fs.unlinkSync(filePath);
      });
    }
  },
  
  getProductFromEditRequest: async (req, res) => {
    const { id } = req.params;
  
    // Find product edit request by productId and populate category name
    const data = await PRODUCT_EDIT_REQUEST.findOne({ productId: id }).populate({ path: 'investmentType', model: CATEGORY, select: 'name' });
  
    // Send the retrieved data
    return res.status(200).json({
      success: true,
      message: `Retrieved Successfully!`,
      data,
    });
  },
  
  manageProductEdit: async (req, res) => {
    const { id } = req.params;
    const { status, declineReason } = req.body;
  
    // Get edit request and original product
    const editedProduct = await PRODUCT_EDIT_REQUEST.findOne({ productId: id });
    const originalProd = await PRODUCT.findById(id);
  
    if (status === 'Approve') {
      // Prepare update data and update the product
      const { _id, productId, ...updateFields } = editedProduct.toObject();
      await PRODUCT.findByIdAndUpdate(id, {
        $set: {
          ...updateFields,
          isProductRequest: false,
          editRequestDeclineReason: '',
          ...(originalProd?.verificationStatus === 'rejected' ? { verificationStatus: 'pending' } : {}),
        },
      });
  
      // Remove the edit request entry
      await PRODUCT_EDIT_REQUEST.findOneAndDelete({ productId: id });
    } else {
      // If declined, update product with decline reason and remove edit request
      await PRODUCT.findByIdAndUpdate(id, { $set: { isProductRequest: false, editRequestDeclineReason: declineReason } });
      await PRODUCT_EDIT_REQUEST.findOneAndDelete({ productId: id });
    }
  
    // Prepare and send notification to seller
    const notificationData = {
      actionType: `product_${status}d`,
      title: `${status.charAt(0).toUpperCase() + status.slice(1)}d`,
      message: [`Your request to edit the product "${editedProduct.productName}" has been ${status}d. ${status === 'Decline' ? `Reason: ${declineReason}` : ''}`],
    };
  
    await createNotification([editedProduct.userId], notificationData, [], {
      sellerNotification: true,
    });
  
    return res.status(200).json({
      success: true,
      message: `Product Edit Request ${status}d Successfully!`,
    });
  },
  
  bestSellingSellerProducts: async (req, res) => {
    const userId = req.user?._id;
  
    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID not provided' });
    }
  
    // Aggregate to get best selling products by valueRaised
    const bestSellingProducts = await PRODUCT.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          totalValueRaised: { $sum: '$valueRaised' },
          products: { $push: { _id: '$_id', productName: '$productName', valueRaised: '$valueRaised' } },
        },
      },
      { $unwind: '$products' },
      {
        $project: {
          productName: '$products.productName',
          valueRaised: '$products.valueRaised',
          sellingScore: {
            $round: [{ $multiply: [{ $divide: ['$products.valueRaised', '$totalValueRaised'] }, 100] }, 2],
          },
        },
      },
      { $sort: { sellingScore: -1 } },
      { $limit: 5 },
    ]);
  
    return res.status(200).json({
      success: true,
      message: 'Seller best-selling products retrieved successfully',
      data: bestSellingProducts,
    });
  },
};  
// Add wishlist status if user is logged in
const addWishlistStatus = async (productArray,userId) => {
  if (!userId || userId == 'undefined') return productArray;
  return Promise.all(
    productArray.map(async (product) => {
      const foundItem = await WISHLIST.findOne({ $and: [{ userId:  userId }, { productId:product._id }] });
      return {
        ...product,
        isInWishlist: foundItem ? true :  false,
      };
    })
  );
};
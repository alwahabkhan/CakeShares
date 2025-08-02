// Destructure global variables and helper functions
const { CATEGORY } = global; // Access the CATEGORY model
const { uploadImages, generatePreSignedUrl, filterUserQuery, pagination } = require('../helper'); // Helper functions

module.exports = {
  // Create Category function
  createCategory: async (req, res, next) => {
    const categoryData = req.body; // Get category data from the request body

    // Check if the category name is provided
    if (!categoryData?.name) return res.status(404).json({ succes: false, message: 'Category Name is Required!' });

    // Check if the category already exists
    const isCategoryExists = await CATEGORY.findOne({ name: categoryData?.name });

    // If the category already exists, return an error
    if (isCategoryExists) {
      return res.status(403).json({
        success: false,
        message: `Category with the name '${isCategoryExists?.name}' Already Exists!`,
      });
    }

    // If the request contains a file (icon), upload the file
    if (req.file) {
      try {
        const currentTime = Date.now(); // Get current timestamp for unique folder name
        const { locations } = await uploadImages(req.file, `Category/${currentTime}`); // Upload the image
        categoryData.icon = locations.icon[0]; // Store the icon URL in categoryData
      } catch (err) {
        console.error(err); // Log any error during file upload
        return res.status(500).json({
          success: false,
          message: 'Error in Uploading Icon!', // Return error if image upload fails
        });
      }
    }

    // Create a new category in the database
    await CATEGORY.create(categoryData);

    // Respond with success message
    return res.status(201).json({
      success: true,
      message: 'Category Created Successfully!',
    });
  },

  // Get All Categories function
  getAllCategories: async (req, res) => {
    let { page, itemsPerPage, searchText, getAll } = {
      ...req.query, // Get query parameters from the request
      ...filterUserQuery(req), // Filter the user query based on custom logic
    };

    // Construct search query using regex for category name search
    const query = {
      $and: [
        {
          $or: [{ name: { $regex: new RegExp(searchText, 'i') } }], // Case-insensitive search for category name
        },
      ],
    };

    // Aggregate query to get total categories and count
    const counts = await CATEGORY.aggregate([
      {
        $facet: {
          totalCategories: [{ $match: query }, { $count: 'count' }],
          totalCategoryCount: [{ $count: 'count' }],
        },
      },
    ]);

    // Extract total category counts
    const totalCategories = counts[0].totalCategories[0]?.count || 0;
    const totalCategoryCount = counts[0].totalCategoryCount[0]?.count || 0;

    let categories = [];

    // If 'getAll' is true, return all categories without pagination
    if (getAll === 'true') {
      categories = await CATEGORY.find(query).select('_id name bgColor textColor icon').sort({ created_at: 1 }).lean().exec();
    } else {
      // Otherwise, paginate the results based on the provided page and itemsPerPage
      categories = await CATEGORY.find(query)
        .lean()
        .sort({ created_at: -1 })
        .skip((page - 1) * itemsPerPage) // Skip items based on current page
        .limit(itemsPerPage) // Limit items per page
        .exec();
    }

    // Return categories with pagination info
    return res.status(200).json({
      success: true,
      message: 'Categories Retrieved Successfully!',
      allCategories: totalCategoryCount, // Total count of all categories
      ...pagination(categories, page, totalCategories, itemsPerPage, getAll), // Add pagination metadata
    });
  },

  // Update Category function
  updateCategory: async (req, res) => {
    const { id } = req.params; // Get category ID from URL parameters
    const categoryData = req.body; // Get category data from the request body

    // Check if the category with the same name already exists (excluding the current category)
    const isCategoryExists = await CATEGORY.findOne({
      $and: [{ name: categoryData?.name }, { _id: { $ne: id } }],
    });

    // If the category exists, return an error
    if (isCategoryExists) {
      return res.status(403).json({
        success: false,
        message: `Category with the name '${isCategoryExists?.name}' already exists!`,
      });
    }

    // If the request contains a file (icon), upload the file
    if (req.file) {
      const currentTime = Date.now(); // Get current timestamp for unique folder name
      const { locations } = await uploadImages(req.file, `Category/${currentTime}`); // Upload the image
      categoryData.icon = locations.icon[0]; // Store the icon URL in categoryData
    }

    // Update the category in the database
    await CATEGORY.findByIdAndUpdate(id, categoryData);

    // Respond with success message
    return res.status(200).json({ success: true, message: 'Category Updated Successfully!' });
  },
};

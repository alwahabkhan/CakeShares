// Destructure global models and helper functions
const { USER, INVESTMENT, PRODUCT, CATEGORY, ADMIN } = global; // Access necessary models
const { filterUserQuery, pagination, productFilter, userFilter, createNotification, sendSocketNotification } = require('../helper'); // Helper functions

module.exports = {
  // Function to get dashboard cards data
  getDashboardCards: async (req, res) => {
    // Get the count of users and investments from the database
    const userCount = await USER.countDocuments(); // Count the total number of users
    const investmentCount = await INVESTMENT.countDocuments(); // Count the total number of investments

    // Respond with success message and dashboard data
    return res.status(200).json({
      success: true,
      message: 'Dashboard Cards Analytics Retrieved Successfully!',
      cardsData: { userCount, investmentCount }, // Return user and investment counts as cards data
    });
  },

  // Function to get all investments with filtering and pagination
  getAllInvestmentsSuper: async (req, res) => {
    // Extract query parameters and apply filters
    let { page, itemsPerPage, startDate, endDate, searchText } = {
      ...req.query, // Get query parameters from the request
      ...filterUserQuery(req), // Filter the user query based on custom logic
    };

    // Initialize the query object
    const query = {
      $and: [], // Empty array for AND conditions
    };

    // Add date range condition if both start and end dates are provided
    if (startDate && endDate) {
      const start = new Date(startDate); // Convert startDate to Date object
      start.setHours(0, 0, 0, 0); // Set start time to 00:00:00
      const end = new Date(endDate); // Convert endDate to Date object
      end.setHours(23, 59, 59, 999); // Set end time to 23:59:59
      query.$and.push({ created_at: { $gte: start, $lt: end } }); // Add date condition to the query
    }

    // If searchText is not 'undefined' or 'null', apply it to the query
    searchText = searchText && searchText !== 'undefined' && searchText !== 'null' ? searchText : '';
    
    // Add user and product filtering based on searchText
    query.$and.push({
      $or: [
        {
          userId: {
            $in: (await userFilter(searchText)) ?? [], // Filter users based on searchText
          },
        },
        {
          product: {
            $in: (await productFilter(searchText)) ?? [], // Filter products based on searchText
          },
        },
      ],
    });

    // Declare variables for items and total items
    let items, totalItems;
    
    // Count the total number of items that match the query
    totalItems = await INVESTMENT.countDocuments(query).exec();

    // Fetch the investments based on the query with pagination and population
    items = await INVESTMENT.find(query)
      .lean() // Return plain JavaScript objects instead of Mongoose documents
      .populate([ // Populate user and product data for each investment
        { path: 'userId', model: 'user', select: 'fullName sellerType isVerified _id' }, // Populate user data
        {
          path: 'product',
          model: PRODUCT,
          populate: {
            path: 'investmentType', // Populate investmentType within product
            model: CATEGORY,
            select: 'name', // Only select the 'name' field from the category
          },
        },
      ])
      .skip((+page - 1) * +itemsPerPage) // Skip items based on the current page number
      .limit(+itemsPerPage) // Limit the number of items per page
      .exec();

    // Get the total count of products in the database
    const allProductsinDb = await PRODUCT.countDocuments();

    // Respond with the investment data, pagination info, and total product count
    return res.status(200).json({
      success: true,
      message: `Investments Retrieved Successfully!`,
      allProductsinDb, // Return the total number of products in the database
      ...pagination(items, +page, totalItems, +itemsPerPage), // Return the paginated investment data
    });
  },
};

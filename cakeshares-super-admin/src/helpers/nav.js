// Importing all required icons and images used in the navigation menu
import Dashboard from '../../public/assets/Dashboard.png';
import Portfolio from '../../public/assets/Portfolio.png';
import Category from '../../public/assets/Category.png';
import Payout from '../../public/assets/Payout.png';
import Reports from '../../public/assets/Reports.png';
import stakeChat from '../../public/assets/stakeChat.png';
import comunityChat from '../../public/assets/comunityChat.png';
import settingIcon from '../../public/assets/settingIcon.png';
import navlogoutIcon from '../../public/assets/navlogoutIcon.png';
import mangeUser from '../../public/assets/mangeUser.svg';
import Permissions from '../../public/assets/permissions.svg';
import Roles from '../../public/assets/roles.svg';
import Users from '../../public/assets/users.svg';

// Navigation configuration for Individual Seller Panel
export const indivisualSellerNav = [
  {
    // Main menu section for dashboard and management
    name: 'Menu',
    link: [
      {
        navigation: '/dashboard', // Dashboard route
        name: 'Dashboard', // Label to display
        icon: Dashboard, // Icon for the item
      },
      {
        navigation: '/manage-user', // Route for managing users
        name: 'Manage Users',
        icon: mangeUser,
      },
      {
        navigation: '/manage-products', // Route for managing products
        name: 'Manage Products',
        icon: Portfolio,
      },
      {
        navigation: '/manage-categories', // Route for managing categories
        name: 'Manage Categories',
        icon: Category,
      },
      {
        navigation: '/manage-payouts', // Route for handling payouts
        name: 'Manage Payouts',
        icon: Payout,
      },
      {
        navigation: '/manage-reports', // Route for viewing reports
        name: 'Manage Reports',
        icon: Reports,
      },
    ],
  },
  {
    // Section for chat-related pages
    name: 'Messages & Chats',
    link: [
      {
        navigation: '/community-chat', // Community chat page
        name: 'Community Chat',
        icon: comunityChat,
      },
      {
        navigation: '/investor-chat', // Chat with investors
        name: "Investor's Chat",
        icon: stakeChat,
      },
    ],
  },
  {
    // Customer Relationship Management (CRM) section
    name: 'C.R.M',
    link: [
      {
        navigation: '/permissions', // Page to manage permissions
        name: 'Permissions',
        icon: Permissions,
      },
      {
        navigation: '/roles', // Page to manage roles
        name: 'Roles',
        icon: Roles,
      },
      {
        navigation: '/admins', // Admins management page
        name: 'Admins',
        icon: Users,
      },
    ],
  },
  {
    // System-related settings and logout
    name: 'System',
    link: [
      {
        navigation: '/settings', // Application settings page
        name: 'Settings',
        icon: settingIcon,
      },
      {
        navigation: '/log-out', // Logout link
        name: 'Log Out',
        icon: navlogoutIcon,
      },
    ],
  },
];

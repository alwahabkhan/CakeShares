// Importing icons from react-icons library
import { IoLogOut, IoSettingsSharp } from "react-icons/io5";

// Importing images/icons used for navigation
import Dashboard from "../_assets/Dashboard.png";
import Portfolio from "../_assets/Portfolio.png";
import privateChat from "../_assets/privateChat.png";
import stakeChat from "../_assets/stakeChat.png";
import comunityChat from "../_assets/comunityChat.png";
import navWalletIcon from "../_assets/navWalletIcon.png";
import settingIcon from "../_assets/settingIcon.png";
import navlogoutIcon from "../_assets/navlogoutIcon.png";
import Permissions from "../_assets/permissions.svg";
import Roles from "../_assets/roles.svg";
import Users from "../_assets/users.svg";

// Navigation menu for individual sellers
export const indivisualSellerNav = [
  {
    name: "Menu", // Main category name
    link: [
      {
        navigation: "/dashboard", // Route path
        name: "Dashboard", // Display name
        icon: Dashboard, // Icon image
      },
      {
        navigation: "/portfolio",
        name: "Portfolio",
        icon: Portfolio,
      },
    ],
  },
  {
    name: "Messages & Chats",
    link: [
      {
        navigation: "/private-chat",
        name: "Private Chat",
        icon: privateChat,
      },
      {
        navigation: "/investor-chat",
        name: "Investor's Chat",
        icon: stakeChat,
      },
      {
        navigation: "/community-chat",
        name: "Community Chat",
        icon: comunityChat,
      },
    ],
  },
  {
    name: "System",
    link: [
      {
        navigation: "/wallet",
        name: "My Wallet",
        icon: navWalletIcon,
      },
      {
        navigation: "/profile",
        name: "Settings",
        icon: settingIcon,
      },
      {
        navigation: "/Log-Out",
        name: "Log Out",
        icon: navlogoutIcon,
      },
    ],
  },
];

// Navigation menu for company sellers
export const companySellerNav = [
  {
    name: "Menu",
    link: [
      {
        navigation: "/dashboard",
        name: "Dashboard",
        icon: Dashboard,
      },
      {
        navigation: "/portfolio",
        name: "Portfolio",
        icon: Portfolio,
      },
    ],
  },
  {
    name: "Messages & Chats",
    link: [
      {
        navigation: "/private-chat",
        name: "Private Chat",
        icon: privateChat,
        // Reserved for additional metadata (commented out)
        // type: 'private',
        // nav: '/private-chat',
      },
      {
        navigation: "/investor-chat",
        name: "Investor's Chat",
        icon: stakeChat,
        // type: 'stake',
        // nav: '/stakeholder-chat',
      },
      {
        navigation: "/community-chat",
        name: "Community Chat",
        icon: comunityChat,
        // type: 'community',
        // nav: '/community-chat',
      },
    ],
  },
  {
    name: "C.R.M", // Customer Relationship Management section
    link: [
      {
        navigation: "/permissions",
        name: "Permissions",
        icon: Permissions,
      },
      {
        navigation: "/roles",
        name: "Roles",
        icon: Roles,
      },
      {
        navigation: "/users",
        name: "Users",
        icon: Users,
      },
    ],
  },
  {
    name: "System",
    link: [
      {
        navigation: "/wallet",
        name: "My Wallet",
        icon: navWalletIcon,
      },
      {
        navigation: "/profile",
        name: "Settings",
        icon: settingIcon,
      },
      {
        navigation: "/Log-Out",
        name: "Log Out",
        icon: navlogoutIcon,
      },
    ],
  },
];

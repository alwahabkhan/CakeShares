/* eslint-disable react/jsx-filename-extension */
/* eslint-disable no-unused-vars */
/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable no-plusplus */
import { differenceInCalendarDays, format, formatDistanceToNow } from 'date-fns';
import Compress from 'react-image-file-resizer';

// Set a cookie with optional expiration days and domain
export const setCookie = (name, value, days, domain) => {
  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = `; expires=${date.toUTCString()}`;
  }
  const domainString = domain ? `; domain=${domain}` : '';
  document.cookie = `${name}=${value || ''}${expires}; path=/${domainString}`;

  return true;
};

// Get a cookie by its name
export const getCookie = name => {
  const nameEQ = `${name}=`;
  const ca = typeof document !== 'undefined' && document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

// Clear/remove a cookie by setting its expiration to a past date
export const clearCookie = name => {
  document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;

  return true;
};

// Convert PDF file to base64 string
export const convertPdfBase64 = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result);
    };
  });

// Compress an image file and return base64 string
export const compressImage = (file, type = 'JPEG') =>
  new Promise(resolve => {
    Compress.imageFileResizer(
      file,
      Infinity,
      Infinity,
      type,
      70,
      0,
      uri => {
        resolve(uri);
      },
      'base64',
    );
  });

// Capitalize each word in a string
export const capitalize = (str = '') => {
  const arr = str.toLowerCase().split(' ');

  for (let i = 0; i < arr.length; i++) {
    arr[i] = arr[i].charAt(0).toUpperCase() + arr[i].slice(1);
  }
  const str2 = arr.join(' ');
  return str2;
};

// Return icon class name based on status string
export const getStatusIconClass = (status = '') => {
  switch (status.trim().toLowerCase()) {
    case 'pending':
      return 'icon-clock';
    case 'processing':
      return 'icon-clock';
    case 'approved':
      return 'icon-check-circle';
    case 'rejected':
      return 'icon-error-circle';
    case 'cancelled':
      return 'icon-times-circle';
    default:
      return 'icon-warning';
  }
};

// Convert a date to a specific timezone (e.g. Toronto)
function changeTimezone(date, ianatz) {
  const invdate = new Date(
    date.toLocaleString('en-US', {
      timeZone: ianatz,
    }),
  );
  const diff = date.getTime() - invdate.getTime();
  return new Date(date.getTime() - diff);
}

// Get a date object adjusted to Canada/Eastern timezone
export const getDateObject = e => changeTimezone(new Date(e), 'Canada/Eastern');

// Format a number into currency string (e.g., 1234 => $1,234.00)
export const convertToCurrencyFormat = (amount = '0') =>
  `$${Number(amount)
    .toFixed(2)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

// Shorten a string to a specific length and add ellipsis
export const shortenString = (str, len = 10) => {
  if (!str) return null;
  if (str.length > len) {
    return `${str.substring(0, len)}...`;
  }
  return str;
};

// Convert number to readable format (e.g., 1000 => 1.0K)
export const convertReadable = (amount = 0) =>
  `${
    Math.abs(amount) > 999
      ? `${Math.sign(amount) * (Math.abs(amount) / 1000).toFixed(1)}K`
      : Math.sign(amount) * Math.abs(amount)
  }`;

// Use Google Maps API to geocode an address and return location details
export const GeoCode = async value => {
  try {
    const { results } = typeof window !== 'undefined' && (await new window.google.maps.Geocoder().geocode(value));

    if (!results) {
      throw Error('Unable to load maps');
    }

    const { address_components, geometry, place_id, formatted_address, types } = results[0];
    const address = {};

    // Extract specific components (state, city, etc.) from address
    address_components?.forEach(({ short_name, types }) => {
      if (types.includes('administrative_area_level_1')) {
        address.state = short_name;
      } else if (types.includes('administrative_area_level_2')) {
        address.county = short_name;
      } else if (types.includes('locality')) {
        address.city = short_name;
      } else address[types[0]] = short_name;
    });

    return {
      ...address,
      types,
      place_id,
      latlng: {
        lat: geometry?.location?.lat(),
        lng: geometry?.location?.lng(),
      },
      formatted_address,
    };
  } catch (err) {
    throw Error(err?.message ?? 'Unable to load maps');
  }
};

// Convert any file to base64 string
export const convertToBase64 = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result);
    };
  });

// Convert number to its visit format (1 => 1st, 2 => 2nd, etc.)
export const getVisitNo = visit => {
  switch (visit) {
    case 1:
      return `${String(visit)}st`;
    case 2:
      return `${String(visit)}nd`;
    case 3:
      return `${String(visit)}rd`;
    default:
      return `${String(visit)}th`;
  }
};

// Validate image by checking if it can be loaded
const validateImage = url =>
  new Promise((resolve, reject) => {
    const img = new Image(url);
    img.onerror = img.onabort = async function () {
      reject();
    };
    img.onload = function () {
      resolve();
    };
    img.src = url;
  });

// Check if URL uses valid HTTP or HTTPS protocol
const checkValidImageProtocol = url => {
  if (/(http(s?)):\/\//i.test(url)) {
    return true;
  }
  return false;
};

// Check if URL has valid image extension
const checkValidImageExtension = url => {
  if (['png', 'PNG', 'jpg', 'JPG', 'jpeg', 'JPEG'].includes(url.split(/[#?]/)[0].split('.').pop().trim())) {
    return true;
  }
  return false;
};


// Check if an image URL is invalid by validating image format and protocol
export const checkInValidImage = async url => {
  try {
    await validateImage(url);
    return !(checkValidImageExtension(url) && checkValidImageProtocol(url));
  } catch (ex) {
    return true; // Return true if image validation fails
  }
};

// Limit the number of words in a text and add ellipsis if exceeded
export const limitText = (text, wordLimit) => {
  const words = text.split(' ');
  if (words.length > wordLimit) {
    return words.slice(0, wordLimit).join(' ') + '...';
  }
  return text;
};

// Convert a regular object into FormData, handling files and nested objects
export const convertToFormData = obj => {
  const formData = new FormData();

  Object.keys(obj).forEach(key => {
    if (key === 'images') {
      obj.images.forEach((file, index) => {
        formDataToSend.append(`images[${index}]`, file); // Handle multiple image files
      });
    } else if (key === 'amenities' || (key === 'media' && typeof obj[key] === 'object')) {
      formData.append(key, JSON.stringify(obj[key])); // Stringify arrays/objects
    } else {
      formData.append(key, obj[key]); // Append simple key-value pairs
    }
  });
  return formData;
};

// Get the ordinal suffix for a given day (e.g., 1st, 2nd, 3rd, 4th)
const getOrdinalSuffix = day => {
  if (day > 3 && day < 21) return 'th'; // Handle special case for 11-13
  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
};

// Format a date with an ordinal day and full month-year (e.g., 4th April, 2025)
export const formatDateWithSuffix = dateObj => {
  const date = new Date(dateObj);

  const day = format(date, 'd'); // Day without leading 0
  const monthYear = format(date, 'MMMM, yyyy'); // Month and year
  const ordinalSuffix = getOrdinalSuffix(parseInt(day)); // Get suffix
  return `${day}${ordinalSuffix} ${monthYear}`;
};

// Calculate how many days are left from today to the given date
export const daysLeft = dateObj => {
  const date = new Date(dateObj);
  const daysLeft = differenceInCalendarDays(date, new Date());

  return daysLeft < 10 ? `0${daysLeft} days` : `${daysLeft.toString()} days`;
};

// Convert a date from DD/MM/YYYY format to ISO format YYYY-MM-DD
export const convertDateToISO = dateStr => {
  const [day, month, year] = dateStr.split('/');
  return `${year}-${month}-${day}`;
};

// Debounce function to limit how often a function is called (e.g., API or search)
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

// Convert base64 image data to a File object
export const bas64toFile = async (dataUrl, fileName) => {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], fileName, { type: 'image/jpg' });
};

// Format a number with commas (e.g., 1000000 => 1,000,000)
export const formatNumber = number => {
  return new Intl.NumberFormat().format(number);
};

// Check if a given amenity exists in the amenities array
export const validateAmenity = (e, arr) => {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === e) {
      return true;
    }
  }
  return false;
};

// Check if user is 18 or older based on their birthdate
export const checkAge = birthdate => {
  let birthDate = new Date(birthdate);
  if (isNaN(birthDate)) {
    return 'Invalid date format. Please enter a valid date.';
  }

  let today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  let monthDifference = today.getMonth() - birthDate.getMonth();
  let dayDifference = today.getDate() - birthDate.getDate();

  if (monthDifference < 0 || (monthDifference === 0 && dayDifference < 0)) {
    age--;
  }

  // Check if age is at least 18
  if (age >= 18) {
    return true;
  } else {
    return false;
    console.log('false'); // This line will never run because of the return above
    return false;
  }
};

// Return JSX span tag based on verification and status info
export const getStatus = data => {
  if (data?.verificationStatus === 'rejected') {
    return <span className="product-status-reject">Rejected</span>;
  }
  if (data.valueRaised === data.assetValue) {
    return <span className="product-status-complete">Completed</span>;
  }
  if (data.isVerified) {
    return <span className="product-status-active">Active</span>;
  }
  if (!data.isVerified) {
    return <span className="product-status-new">New</span>;
  } else {
    return '------------';
  }
};

// Find the user's reaction in an array by senderId
export const findReactionByUserId = (array, senderId) => {
  const Index = array.findIndex(obj => obj.senderId?._id === senderId);
  if (Index >= 0) {
    return array[Index]?.reaction;
  } else {
    return array[0]?.reaction; // fallback reaction
  }
};

// Remove duplicate objects in an array based on a specific property
export const removeDuplicates = (array, propertyName) => {
  return Object.values(
    array.reduce(function (unique, current) {
      if (!unique[current[propertyName]]) {
        unique[current[propertyName]] = current;
      }
      return unique;
    }, {}),
  );
};

// Format number to currency format with 2 decimal places (e.g., 2500 => 2,500.00)
export const formatAmount = value => {
  const numberStr = parseFloat(value).toFixed(2);
  return Number(numberStr).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// Get a color from a predefined array based on index or return a random color
export const getRandomColor = index => {
  const colors = ['#408F8C', '#00AFD6', '#0A1149', '#419400'];
  if (index >= 0 && index < colors.length) {
    return colors[index];
  } else {
    return '#' + Math.floor(Math.random() * 16777215).toString(16); // Generate random color
  }
};

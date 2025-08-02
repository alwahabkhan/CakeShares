/* eslint-disable react/jsx-filename-extension */
/* eslint-disable no-unused-vars */
/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable no-plusplus */
import { differenceInCalendarDays, format } from 'date-fns';
import Compress from 'react-image-file-resizer';
import styled from 'styled-components';
import Grid from '../components/atoms/Grid';

// Function to set a cookie with a specified name, value, expiration time, and domain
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

// Function to retrieve the value of a cookie by its name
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

// Function to clear a cookie by its name
export const clearCookie = name => {
  if (typeof document !== 'undefined') {
    document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
  } else {
    console.warn('clearCookie function called in a non-browser environment');
  }
  return true;
};

// Function to format a number with commas (thousands separators)
export const formatNumber = number => {
  return new Intl.NumberFormat().format(number);
};

// Function to convert a PDF file to Base64 format
export const convertPdfBase64 = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result);
    };
  });

// Function to compress an image file and return the result as Base64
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

// Function to capitalize the first letter of each word in a string
export const capitalize = (str = '') => {
  const arr = str.toLowerCase().split(' ');

  for (let i = 0; i < arr.length; i++) {
    arr[i] = arr[i].charAt(0).toUpperCase() + arr[i].slice(1);
  }
  const str2 = arr.join(' ');
  return str2;
};

// Function to return the appropriate icon class based on the status value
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

// Function to change the timezone of a given date object
function changeTimezone(date, ianatz) {
  // suppose the date is 12:00 UTC
  const invdate = new Date(
    date.toLocaleString('en-US', {
      timeZone: ianatz,
    }),
  );

  // then invdate will be 07:00 in Toronto
  // and the diff is 5 hours
  const diff = date.getTime() - invdate.getTime();

  // so 12:00 in Toronto is 17:00 UTC
  return new Date(date.getTime() - diff); // needs to substract
}

// Function to get the date object for a specific timezone
export const getDateObject = e => changeTimezone(new Date(e), 'Canada/Eastern');

// Function to format a number as currency (e.g., $1,000.00)
export const convertToCurrencyFormat = (amount = '0') =>
  `$${Number(amount)
    .toFixed(2)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

// Function to shorten a string if it exceeds a specified length
export const shortenString = (str, len = 10) => {
  if (!str) return null;
  if (str.length > len) {
    return `${str.substring(0, len)}...`;
  }
  return str;
};

// Function to convert a number to a more readable format (e.g., 1K, 1.5K)
export const convertReadable = (amount = 0) =>
  `${Math.abs(amount) > 999
    ? `${Math.sign(amount) * (Math.abs(amount) / 1000).toFixed(1)}K`
    : Math.sign(amount) * Math.abs(amount)
  }`;

// Function to geocode a location and retrieve the address components
export const GeoCode = async value => {
  try {
    const { results } = typeof window !== 'undefined' && (await new window.google.maps.Geocoder().geocode(value));

    if (!results) {
      throw Error('Unable to load maps');
    }
    const { address_components, geometry, place_id, formatted_address, types } = results[0];
    const address = {};
    // eslint-disable-next-line no-shadow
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

// Function to convert a file to Base64 format
export const convertToBase64 = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result);
    };
  });

// Function to return the visit number as a string with the appropriate suffix (1st, 2nd, 3rd, etc.)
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

// Function to debounce a function call, delaying execution until after a specified delay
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


export const getOfferDetails = ({
  offer_type,
  // eslint-disable-next-line no-unused-vars
  offer_details: { minimum_amount, minimum_visit, maximum_amount, plastk_points_value, plastk_points },
  stores,
  duration: { startDate, endDate },
  state
}) => {
  // Check if essential details are missing before proceeding with the offer display
  if (!stores.length || !offer_type || !plastk_points_value || !startDate || !endDate) return '';

  // Styled components for displaying text with consistent styles
  const Text = styled.span`
    display: block;
    margin: 0 0 15px;

    &:last-child {
      margin: 0;
    }
  `;

  // Styled wrapper for offer text with padding and background
  const TextWrap = styled.div`
    width: 100%;
    font-size: 14px;
    line-height: 20px;
    border: 1px solid #dadada;
    border-radius: 5px;
    margin: 0 0 20px;
    padding: 25px 20px;
    background: var(--white);
    display: flex;
    flex-direction: column;
    justify-content: center;
  `;

  try {
    // Handling different offer types through a switch statement
    switch (offer_type) {
      case 'dollarBased':
        return (
          <>
            <Text>
              Spend at least {convertToCurrencyFormat(minimum_amount)} and receive {plastk_points_value} plastk points.
            </Text>
            <Text>
              Offer valid between{' '}
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} To ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </Text>
            <Text>*Terms And Conditions Apply</Text>
          </>
        );

      case 'repeatVisit':
        return (
          <>
            <Text>
              Visit {minimum_visit} times and receive {plastk_points_value} plastk points on the{' '}
              {(() => {
                // Determines the correct suffix (st, nd, rd, th) for the number of visits
                switch (+String(minimum_visit).split('')[String(minimum_visit).split('').length - 1]) {
                  case 1:
                    return `${String(minimum_visit)}st`;
                  case 2:
                    return `${String(minimum_visit)}nd`;
                  case 3:
                    return `${String(minimum_visit)}rd`;
                  default:
                    return `${String(minimum_visit)}th`;
                }
              })()}{' '}
              visit.
            </Text>
            <Text>
              Offer valid between{' '}
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} to ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </Text>
            <Text>*Terms And Conditions Apply</Text>
          </>
        );

      case 'initialOffer':
        return (
          <Grid xs={1} sm={2} gap={20} css="margin-top:20px">
            <TextWrap>
              <Text>Introductory Offer</Text>
              <Text>
                {getVisitNo(Number(Object.keys(state?.initial_offer)[0]))}
                &nbsp;Visit - Spend&nbsp;
                {convertToCurrencyFormat(minimum_amount)}&nbsp;Or More And Receive {state?.initial_offer['1']}% In
                Plastk Points, Up to {((state?.initial_offer['1'] / 100) * state?.maximum_amount * 200).toFixed(0)}
                &nbsp;Points
              </Text>
              <Text>Expires {format(getDateObject(new Date(endDate).toString()), 'MMM do yyyy hh:mm a')}</Text>
              <Text>*Terms And Conditions Apply</Text>
            </TextWrap>
            <TextWrap>
              {Object.values(state?.initial_offer).map((val, index) => (
                <Text key={index + 1}>
                  {`${getVisitNo(index + 1)} visit- ${val}% in Plastk Reward Points up to`}
                  &nbsp;
                  {`${((val / 100) * state?.maximum_amount * 200).toFixed(0)}`}
                  &nbsp;Points
                </Text>
              ))}
              {state?.every_day_offer && (
                <Text>
                  {`Everyday visit- ${state?.every_day_offer}% in Plastk Reward Points up to`}
                  &nbsp;
                  {`${((state?.every_day_offer / 100) * state?.maximum_amount * 200).toFixed(0)}`}
                  &nbsp;Points
                </Text>
              )}
            </TextWrap>
          </Grid>
        );

      case 'percentBased':
        return (
          <>
            <Text>
              Spend ${minimum_amount} or more and receive {plastk_points}% in plastk points, <br />
              up to a maximum of{' '}
              {plastk_points_value % 1 !== 0
                ? convertToCurrencyFormat(plastk_points_value)
                : convertToCurrencyFormat(0)}
              points.
            </Text>
            <Text>
              Offer valid between{' '}
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} to ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </Text>
            <Text>*Terms And Conditions Apply</Text>
          </>
        );

      default:
        return (
          <>
            <Text>Wrong Offer Type ....</Text>
            <Text>Offer valid between ---- ----</Text>
            <Text>*Terms And Conditions Apply</Text>
          </>
        );
    }
  } catch (e) {
    // Handle errors by displaying the error message
    return (
      <>
        <Text>{e.message}</Text>
        <Text>Offer valid between ---- ----</Text>
        <Text>*Terms And Conditions Apply</Text>
      </>
    );
  }
};

// This function returns the formatted offer text based on offer type and details
export const getOfferText = ({
  offer_type,
  // eslint-disable-next-line no-unused-vars
  offer_details: { minimum_amount, minimum_visit, maximum_amount, plastk_points_value, plastk_points, initial_offer, every_day_offer },
  stores,
  duration: { startDate, endDate }
}) => {
  switch (offer_type) {
    case 'dollarBased':
      // Returns a string for dollar-based offers
      return `Spend at least ${convertToCurrencyFormat(minimum_amount)} And receive ${plastk_points_value} Plastk points`;

    case 'repeatVisit':
      // Returns a string for repeat visit-based offers
      return `Visit ${minimum_visit} Times And recieve ${plastk_points_value} Plastk points on the
        ${(() => {
          // Determines the correct suffix (st, nd, rd, th) for the number of visits
          switch (+String(minimum_visit).split('')[String(minimum_visit).split('').length - 1]) {
            case 1:
              return `${String(minimum_visit)}st`;
            case 2:
              return `${String(minimum_visit)}nd`;
            case 3:
              return `${String(minimum_visit)}rd`;
            default:
              return `${String(minimum_visit)}th`;
          }
        })()} visit.`;

    case 'percentBased':
      // Returns a string for percent-based offers
      return `Spend ${parseFloat(+minimum_amount).toFixed(2)} Or More
                And recieve ${plastk_points}% in Plastk points, up to a
                maximum of
                ${plastk_points * 2 * maximum_amount}
                points.`;

    case 'initialOffer':
      // Returns a string for initial offers
      return `Visit ${minimum_visit} times and receive ${plastk_points_value} plastk points on the
              ${(() => {
          // Determines the correct suffix (st, nd, rd, th) for the number of visits
          switch (+String(minimum_visit).split('')[String(minimum_visit).split('').length - 1]) {
            case 1:
              return `${String(minimum_visit)}st`;
            case 2:
              return `${String(minimum_visit)}nd`;
            case 3:
              return `${String(minimum_visit)}rd`;
            default:
              return `${String(minimum_visit)}th`;
          }
        })()}
              visit`;

    default:
      return null;
  }
};

// Function to display offer details based on the offer type
export const getOfferDetailsAppView = ({
  offer_type,
  // Destructure the offer_details object to extract relevant fields
  offer_details: {
    minimum_amount,
    minimum_visit,
    maximum_amount,
    plastk_points_value,
    plastk_points,
    initial_offer,
    every_day_offer,
  },
  stores,
  duration: { startDate, endDate },
}) => {
  // Return an empty string if any required fields are missing
  if (!stores.length || !offer_type || !plastk_points_value || !startDate || !endDate) return '';

  try {
    // Switch based on the offer type to render the appropriate offer details
    switch (offer_type) {
      // Case for dollar-based offers
      case 'dollarBased':
        return (
          <>
            <p>
              Spend at least {convertToCurrencyFormat(minimum_amount, 0)} and receive {plastk_points_value} plastk
              points. Offer valid between{' '}
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} To ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </p>
            <p>*Terms And Conditions Apply</p>
          </>
        );

      // Case for repeat visit-based offers
      case 'repeatVisit':
        return (
          <>
            <p>
              Visit {minimum_visit} times and receive {plastk_points_value} plastk points on the{' '}
              {(() => {
                // Logic to append the correct ordinal suffix (st, nd, rd, th) based on visit number
                switch (+String(minimum_visit).split('')[String(minimum_visit).split('').length - 1]) {
                  case 1:
                    return `${String(minimum_visit)}st`;
                  case 2:
                    return `${String(minimum_visit)}nd`;
                  case 3:
                    return `${String(minimum_visit)}rd`;
                  default:
                    return `${String(minimum_visit)}th`;
                }
              })()}{' '}
              visit. Offer valid between{' '}
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} to ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </p>
            <p>*Terms And Conditions Apply</p>
          </>
        );

      // Case for percent-based offers
      case 'percentBased':
        return (
          <>
            <p>
              Spend ${minimum_amount} or more and receive {plastk_points}% in plastk points, up to a maximum of{' '}
              {plastk_points_value % 1 !== 0
                ? convertToCurrencyFormat(plastk_points_value, 2, false)
                : convertToCurrencyFormat(plastk_points_value, 0, false)}
              points. Offer valid between{' '}
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} to ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </p>
            <p>*Terms And Conditions Apply</p>
          </>
        );

      // Case for initial offer
      case 'initialOffer':
        return (
          <>
            <p>
              Visit {minimum_visit} times and receive {plastk_points_value} plastk points on the &nbsp;
              {(() => {
                // Logic for ordinal suffix like in the repeatVisit case
                switch (+String(minimum_visit).split('')[String(minimum_visit).split('').length - 1]) {
                  case 1:
                    return `${String(minimum_visit)}st`;
                  case 2:
                    return `${String(minimum_visit)}nd`;
                  case 3:
                    return `${String(minimum_visit)}rd`;
                  default:
                    return `${String(minimum_visit)}th`;
                }
              })()}{' '}
              visit. Offer valid between
              {`${format(getDateObject(new Date(startDate).toString()), 'MMM do yyyy hh:mm a')} to ${format(
                getDateObject(new Date(endDate).toString()),
                'MMM do yyyy hh:mm a',
              )}`}
            </p>
            <p>*Terms And Conditions Apply</p>

            {/* 
              This section is commented out, but it could display additional visit-based offers 
              for the user with a percentage of points, based on the initial_offer object.
            */}
            {/* {Object.values(initial_offer).map((val, index) => (
              <p key={index + 1}>
                {`${getVisitNo(index + 1)} visit- ${val}% in Plastk Reward Points up to`}&nbsp;
                {`${((val / 100) * maximum_amount * 200).toFixed(0)}`}&nbsp;Points
              </p>
            ))} */}
            {/* Check if there's an everyday offer and display it */}
            {/* {every_day_offer && (
              <p>
                {`Everyday visit- ${every_day_offer}% in Plastk Reward Points up to`}&nbsp;
                {`${((every_day_offer / 100) * maximum_amount * 200).toFixed(0)}`}&nbsp;Points
              </p>
            )} */}
          </>
        );
      // Default case for unrecognized offer type
      default:
        return (
          <>
            <p>Wrong Offer Type ....</p>
            <p>Offer valid between ---- ----</p>
            <p>*Terms And Conditions Apply</p>
          </>
        );
    }
  } catch (e) {
    // Catch any errors and display them
    return (
      <>
        <p>{e.message}</p>
        <p>Offer valid between ---- ----</p>
        <p>*Terms And Conditions Apply</p>
      </>
    );
  }
};

// Function to validate if an image URL is correct
const validateImage = url =>
  new Promise((resolve, reject) => {
    const img = new Image(url);
    // Event handlers to reject if image fails to load or is aborted
    img.onerror = img.onabort = async function () {
      reject();
    };
    // Resolve if image loads successfully
    img.onload = function () {
      resolve();
    };
    img.src = url;
  });

// Function to check if the image URL is using a valid protocol (http or https)
const checkValidImageProtocol = url => {
  if (/(http(s?)):\/\//i.test(url)) {
    return true;
  }
  return false;
};

// Function to check if the image has a valid extension (png, jpg, jpeg)
const checkValidImageExtension = url => {
  if (['png', 'PNG', 'jpg', 'JPG', 'jpeg', 'JPEG'].includes(url.split(/[#?]/)[0].split('.').pop().trim())) {
    return true;
  }
  return false;
};

// Function to check if an image is valid by validating its URL, protocol, and extension
export const checkInValidImage = async url => {
  try {
    await validateImage(url);
    return !(checkValidImageExtension(url) && checkValidImageProtocol(url));
  } catch (ex) {
    return true;
  }
};

// Function to convert an object to FormData format
export const convertToFormData = obj => {
  const formData = new FormData();

  Object.keys(obj).forEach(key => {
    // Special handling for bankInfo and inheritanceInfo fields to serialize them
    if (
      key === 'bankInfo' ||
      (key === 'inheritanceInfo' && (typeof obj[key] === 'object' || Array.isArray(obj[key])))
    ) {
      formData.append(key, JSON.stringify(obj[key]));
    } else {
      formData.append(key, obj[key]);
    }
  });

  return formData;
};


// Convert a date string in the format 'dd/mm/yyyy' to ISO format 'yyyy-mm-dd'
export const convertDateToISO = dateStr => {
  const [day, month, year] = dateStr.split('/');
  return `${year}-${month}-${day}`;
};

// Helper function to get the ordinal suffix for a day number (e.g., 'st', 'nd', 'rd', 'th')
const getOrdinalSuffix = day => {
  if (day > 3 && day < 21) return 'th';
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

// Format the date with ordinal suffix (e.g., '1st January, 2022')
export const formatDateWithSuffix = dateObj => {
  const date = new Date(dateObj);

  const day = format(date, 'd'); // get the day without leading zeros
  const monthYear = format(date, 'MMMM, yyyy'); // get the month and year
  const ordinalSuffix = getOrdinalSuffix(parseInt(day)); // get the ordinal suffix
  return `${day}${ordinalSuffix} ${monthYear}`;
};

// Calculate the number of days left from the current date
export const daysLeft = dateObj => {
  const date = new Date(dateObj);
  const daysLeft = differenceInCalendarDays(date, new Date());
  console.log(daysLeft, 'Last date');
  if (daysLeft < 0) {
    return `0 days`;
  }
  if (daysLeft === 0) {
    return `Last date`;
  }
  return daysLeft < 10 ? `0${daysLeft} days` : `${daysLeft.toString()} days`;

  // Alternative method using formatDistanceToNow (commented out)
  // return formatDistanceToNow(date, {addSuffix: false});
};

// Helper function to find the index of an object by userId
export const findReactionByUserId = (array, senderId) => {
  const Index = array.findIndex(obj => obj.senderId?._id === senderId);
  if (Index >= 0) {
    return array[Index]?.reaction;
  } else {
    return array[0]?.reaction; // Return default reaction if senderId not found
  }
};

// Convert a base64 image string to a File object
export const bas64toFile = async (dataUrl, fileName) => {
  const res = await fetch(dataUrl); // fetch the image as a Blob
  const blob = await res.blob(); // Convert response to Blob
  return new File([blob], fileName, { type: 'image/jpg' }); // Return a File object
};

// Check if the user is at least 18 years old based on the given birthdate
export const checkAge = birthdate => {
  let birthDate = new Date(birthdate);
  if (isNaN(birthDate)) {
    return 'Invalid date format. Please enter a valid date.'; // Return error if date is invalid
  }

  let today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  let monthDifference = today.getMonth() - birthDate.getMonth();
  let dayDifference = today.getDate() - birthDate.getDate();

  if (monthDifference < 0 || (monthDifference === 0 && dayDifference < 0)) {
    age--; // Subtract 1 from age if the birthday hasn't occurred yet this year
  }

  // Check if age is at least 18
  if (age >= 18) {
    return true;
  } else {
    return false;
  }
};

// Remove all spaces from a string
export const removeSpaces = (str = '') => {
  return str.replace(/ /g, ''); // Replace spaces with an empty string
};

// Format the given date into a more readable format (e.g., '01 Jan 2022 (14:30)')
export const getDateTime = createdAt => {
  const date = new Date(createdAt);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return `${String(date.getDate()).padStart(2, '0')} ${monthNames[date.getMonth()]} ${date.getFullYear()} (${String(
    date.getHours(),
  ).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')})`;
};

// Convert an array of objects to CSV format for download
export const convertArrayOfObjectsToCSV = data => {
  const headers = ['Date', 'Transaction Type', 'Amount'];

  let csv = `${headers.join(',')}\n`;

  // Iterate over each object in the array
  data.forEach(obj => {
    // Extract values for each object
    const row = [
      format(new Date(obj.created_at), 'yyyy-MM-dd'), // Format date to 'yyyy-mm-dd'
      obj.transactionType === 'spend'
        ? `${obj.transactionType}${obj.spendType ? `(${obj.spendType})` : ''}` // Handle spend type
        : obj.transactionType || '------------', // Handle missing transaction type
      obj.amount.$numberDecimal, // Extract amount
    ];

    // Join row elements with commas and add to CSV
    csv += `${row.join(',')}\n`;
  });

  return csv;
};

// Trigger the download of a CSV file with the given data
export const downloadStatement = (data, fileName) => {
  const csvContent = convertArrayOfObjectsToCSV(data); // Convert data to CSV format
  const csvBlob = new Blob([csvContent], { type: 'text/csv' }); // Create a Blob with CSV data

  const downloadLink = document.createElement('a'); // Create a download link
  downloadLink.href = URL.createObjectURL(csvBlob); // Set Blob URL as the href
  downloadLink.download = `${fileName}.csv`; // Set the download filename
  downloadLink.click(); // Trigger the download
};

// Download an image from the given URL
export const downloadImage = async url => {
  try {
    const response = await fetch(url); // Fetch the image from the URL
    if (!response.ok) throw new Error('Network response was not ok'); // Check if response is valid

    const blob = await response.blob(); // Convert response to Blob
    const link = document.createElement('a'); // Create a download link
    link.href = window.URL.createObjectURL(blob); // Set Blob URL as the href
    link.setAttribute('download', 'image.jpg'); // Set the download filename
    document.body.appendChild(link); // Append the link to the body
    link.click(); // Trigger the download
    document.body.removeChild(link); // Remove the link from the body
    window.URL.revokeObjectURL(link.href); // Revoke the Blob URL to free resources
  } catch (error) {
    console.error('Error downloading the image:', error); // Log any errors during the image download
  }
};

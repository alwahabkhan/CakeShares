/* eslint-disable react/jsx-filename-extension */
/* eslint-disable no-unused-vars */
/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable no-plusplus */
import { differenceInCalendarDays, format } from 'date-fns';
import Compress from 'react-image-file-resizer';
import styled from 'styled-components';
import Grid from '../components/atoms/Grid';

// Function to set a cookie with a specific name, value, expiration in days, and domain
export const setCookie = (name, value, days, domain) => {
  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000); // Set expiration time
    expires = `; expires=${date.toUTCString()}`;
  }
  const domainString = domain ? `; domain=${domain}` : ''; // Add domain if provided
  document.cookie = `${name}=${value || ''}${expires}; path=/${domainString}`;

  return true;
};

// Function to retrieve a cookie value by name
export const getCookie = name => {
  const nameEQ = `${name}=`;
  const ca = typeof document !== 'undefined' && document.cookie.split(';'); // Get all cookies
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length); // Remove leading spaces
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length); // Return the cookie value
  }
  return null;
};

// Function to find country label by value from an array of country objects
export const findCountryLabelByValue = (countriesArray, value) => {
  const country = countriesArray.find(country => country.value === value);
  return country ? country.label : null;
};

// Function to clear a cookie by name
export const clearCookie = name => {
  document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`; // Set expiration date in the past to delete cookie
  return true;
};

// Function to download an image from a URL
export const downloadImage = async (url, fileName) => {
  try {
    const response = await fetch(url); // Fetch image data
    if (!response.ok) {
      throw new Error('Network response was not ok'); // Throw error if request fails
    }
    const blob = await response.blob(); // Convert response to a blob
    const link = document.createElement('a'); // Create a temporary link
    link.href = URL.createObjectURL(blob); // Create an object URL for the blob
    link.download = fileName; // Set the download filename
    document.body.appendChild(link); // Append the link to the DOM
    link.click(); // Simulate a click to download the image
    document.body.removeChild(link); // Remove the link after downloading
  } catch (error) {
    console.error('Failed to download image:', error); // Log any errors
  }
};

// Function to format a number with two decimal places
export const formatNumber = number => {
  return new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number);
};

// Function to validate if an amenity is in a provided array
export const validateAmenity = (e, arr) => {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === e) {
      return true; // Return true if found
    }
  }
  return false; // Return false if not found
};

// Function to find the reaction by userId from an array of reactions
export const findReactionByUserId = (array, senderId) => {
  const Index = array.findIndex(obj => obj.senderId?._id === senderId);
  if (Index >= 0) {
    return array[Index]?.reaction; // Return the reaction if found
  } else {
    return array[0]?.reaction; // Return the default reaction
  }
};

// Function to convert a PDF file to base64 encoding
export const convertPdfBase64 = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(file); // Read file as base64
    reader.onload = () => {
      resolve(reader.result); // Resolve the base64 data
    };
  });

// Function to compress an image file to a specified format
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
        resolve(uri); // Return the compressed image as base64
      },
      'base64',
    );
  });

// Function to capitalize the first letter of each word in a string
export const capitalize = (str = '') => {
  const arr = str.toLowerCase().split(' ');

  for (let i = 0; i < arr.length; i++) {
    arr[i] = arr[i].charAt(0).toUpperCase() + arr[i].slice(1); // Capitalize first letter
  }
  const str2 = arr.join(' '); // Join the words back together
  return str2;
};

// Function to get the appropriate icon class based on the status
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

// Function to change the timezone of a date
function changeTimezone(date, ianatz) {
  // suppose the date is 12:00 UTC
  const invdate = new Date(
    date.toLocaleString('en-US', {
      timeZone: ianatz,
    }),
  );

  // Calculate the time difference
  const diff = date.getTime() - invdate.getTime();

  // Subtract the difference to convert to the target timezone
  return new Date(date.getTime() - diff);
}

// Function to get the date object in a specified timezone
export const getDateObject = e => changeTimezone(new Date(e), 'Canada/Eastern');

// Function to format a number as currency
export const convertToCurrencyFormat = (amount = '0') =>
  `$${Number(amount)
    .toFixed(2)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

// Function to shorten a string to a specified length
export const shortenString = (str, len = 10) => {
  if (!str) return null;
  if (str.length > len) {
    return `${str.substring(0, len)}...`; // Return shortened string
  }
  return str;
};

// Function to check if the user is 18 or older based on their birthdate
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
    age--; // Adjust age if the birthday hasn't occurred yet this year
  }

  // Check if age is at least 18
  if (age >= 18) {
    return true; // Return true if 18 or older
  } else {
    return false; // Return false if under 18
  }
};


// Converts an amount to a readable format, e.g., 1500 becomes "1.5K"
export const convertReadable = (amount = 0) =>
  `${
    Math.abs(amount) > 999
      ? `${Math.sign(amount) * (Math.abs(amount) / 1000).toFixed(1)}K` // Converts large numbers to 'K'
      : Math.sign(amount) * Math.abs(amount) // Keeps the number as it is if it's less than 1000
  }`;

// Geocodes an address using the Google Maps Geocoder API
export const GeoCode = async value => {
  try {
    // Fetch results from Google Maps API geocode
    const { results } = typeof window !== 'undefined' && (await new window.google.maps.Geocoder().geocode(value));

    if (!results) {
      throw Error('Unable to load maps');
    }

    // Destructures the address components and location details
    const { address_components, geometry, place_id, formatted_address, types } = results[0];
    const address = {};

    // Processes the address components and assigns the appropriate keys
    address_components?.forEach(({ short_name, types }) => {
      if (types.includes('administrative_area_level_1')) {
        address.state = short_name;
      } else if (types.includes('administrative_area_level_2')) {
        address.county = short_name;
      } else if (types.includes('locality')) {
        address.city = short_name;
      } else address[types[0]] = short_name;
    });

    // Returns formatted address and geographical details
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
    // Catches errors in the geocoding process and throws them
    throw Error(err?.message ?? 'Unable to load maps');
  }
};

// Converts a file to its base64 encoded string
export const convertToBase64 = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result); // Resolves with the base64 encoded string
    };
  });

// Returns the visit number with the corresponding suffix (e.g., 1st, 2nd, 3rd, 4th)
export const getVisitNo = visit => {
  switch (visit) {
    case 1:
      return `${String(visit)}st`; // Returns '1st'
    case 2:
      return `${String(visit)}nd`; // Returns '2nd'
    case 3:
      return `${String(visit)}rd`; // Returns '3rd'
    default:
      return `${String(visit)}th`; // Returns 'nth' for all other numbers
  }
};

// Generates the offer details based on the offer type and other parameters
export const getOfferDetails = ({
  offer_type,
  offer_details: { minimum_amount, minimum_visit, maximum_amount, plastk_points_value, plastk_points },
  stores,
  duration: { startDate, endDate },
  state,
}) => {
  if (!stores.length || !offer_type || !plastk_points_value || !startDate || !endDate) return ''; // Checks for missing details

  const Text = styled.span`
    display: block;
    margin: 0 0 15px;

    &:last-child {
      margin: 0;
    }
  `;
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
    // Switch statement to handle different offer types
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
                switch (+String(minimum_visit).split('')[String(minimum_visit).split('').length - 1]) {
                  case 1:
                    return `${String(minimum_visit)}st`; // Handles '1st'
                  case 2:
                    return `${String(minimum_visit)}nd`; // Handles '2nd'
                  case 3:
                    return `${String(minimum_visit)}rd`; // Handles '3rd'
                  default:
                    return `${String(minimum_visit)}th`; // Handles 'nth'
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
                {getVisitNo(Number(Object.keys(state?.initial_offer)[0]))}&nbsp;Visit - Spend&nbsp;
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
                  {`${getVisitNo(index + 1)} visit- ${val}% in Plastk Reward Points up to`}&nbsp;
                  {`${((val / 100) * state?.maximum_amount * 200).toFixed(0)}`}&nbsp;Points
                </Text>
              ))}
              {state?.every_day_offer && (
                <Text>
                  {`Everyday visit- ${state?.every_day_offer}% in Plastk Reward Points up to`}&nbsp;
                  {`${((state?.every_day_offer / 100) * state?.maximum_amount * 200).toFixed(0)}`}&nbsp;Points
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
    // Catches and displays any error that occurred in the offer processing
    return (
      <>
        <Text>{e.message}</Text>
        <Text>Offer valid between ---- ----</Text>
        <Text>*Terms And Conditions Apply</Text>
      </>
    );
  }
};


// Function to generate offer text based on offer type and details
export const getOfferText = ({
  offer_type,
  // eslint-disable-next-line no-unused-vars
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
  switch (offer_type) {
    // Case for dollar-based offers
    case 'dollarBased':
      return `Spend at least ${convertToCurrencyFormat(
        minimum_amount,
      )} And receive ${plastk_points_value} Plastk points`;

    // Case for repeat visit-based offers
    case 'repeatVisit':
      return `Visit ${minimum_visit} Times And receive ${plastk_points_value} Plastk points on the
        ${(() => {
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

    // Case for percent-based offers
    case 'percentBased':
      return `Spend ${parseFloat(+minimum_amount).toFixed(2)} Or More
                And recieve ${plastk_points}% in Plastk points, up to a
                maximum of
                ${plastk_points * 2 * maximum_amount}
                points.`;

    // Case for initial offer-based offers
    case 'initialOffer':
      return `Visit ${minimum_visit} times and receive ${plastk_points_value} plastk points on the
              ${(() => {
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

    // Default case for unsupported offer types
    default:
      return null;
  }
};

// Function to generate offer details for the app view based on offer type and details
export const getOfferDetailsAppView = ({
  offer_type,
  // eslint-disable-next-line no-unused-vars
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
  // Return empty string if required details are missing
  if (!stores.length || !offer_type || !plastk_points_value || !startDate || !endDate) return '';
  try {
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

      // Case for initial offer-based offers
      case 'initialOffer':
        return (
          <>
            <p>
              Visit {minimum_visit} times and receive {plastk_points_value} plastk points on the &nbsp;
              {(() => {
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

            {/* Uncomment below lines if needed for displaying initial offer details */}
            {/* {Object.values(initial_offer).map((val, index) => (
              <p key={index + 1}>
                {`${getVisitNo(index + 1)} visit- ${val}% in Plastk Reward Points up to`}&nbsp;
                {`${((val / 100) * maximum_amount * 200).toFixed(0)}`}&nbsp;Points
              </p>
            ))}
            {every_day_offer && (
              <p>
                {`Everyday visit- ${every_day_offer}% in Plastk Reward Points up to`}&nbsp;
                {`${((every_day_offer / 100) * maximum_amount * 200).toFixed(0)}`}&nbsp;Points
              </p>
            )} */}
          </>
        );

      // Default case for unsupported offer types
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
    // Handle errors gracefully and display error message
    return (
      <>
        <p>{e.message}</p>
        <p>Offer valid between ---- ----</p>
        <p>*Terms And Conditions Apply</p>
      </>
    );
  }
};

// Function to validate if the provided URL points to a valid image
const validateImage = url =>
  new Promise((resolve, reject) => {
    const img = new Image(url);
    // eslint-disable-next-line no-multi-assign
    img.onerror = img.onabort = async function () {
      reject();
    };
    img.onload = function () {
      resolve();
    };
    img.src = url;
  });

// Function to check if the image URL uses a valid protocol (HTTP or HTTPS)
const checkValidImageProtocol = url => {
  if (/(http(s?)):\/\//i.test(url)) {
    return true;
  }
  return false;
};

// Function to check if the image URL has a valid extension (png, jpg, jpeg)
const checkValidImageExtension = url => {
  if (['png', 'PNG', 'jpg', 'JPG', 'jpeg', 'JPEG'].includes(url.split(/[#?]/)[0].split('.').pop().trim())) {
    return true;
  }
  return false;
};

// Function to check if the image is valid
export const checkInValidImage = async url => {
  try {
    await validateImage(url);
    return !(checkValidImageExtension(url) && checkValidImageProtocol(url));
  } catch (ex) {
    return true;
  }
};

// Helper function to get the ordinal suffix for a given day number (1st, 2nd, 3rd, 4th, etc.)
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

// Function to format the date with the ordinal suffix (1st, 2nd, 3rd, etc.)
export const formatDateWithSuffix = dateObj => {
  const date = new Date(dateObj);

  const day = format(date, 'd'); // get the day without leading zeros
  const monthYear = format(date, 'MMMM, yyyy'); // get the month and year
  const ordinalSuffix = getOrdinalSuffix(parseInt(day)); // get the ordinal suffix
  return `${day}${ordinalSuffix} ${monthYear}`;
};

// Function to calculate and display the number of days left until the given date
export const daysLeft = dateObj => {
  const date = new Date(dateObj);
  const daysLeft = differenceInCalendarDays(date, new Date());

  return daysLeft < 10 ? `0${daysLeft} days` : `${daysLeft.toString()} days`;
  // console.log(formatDistanceToNow(date));
  // return formatDistanceToNow(date, {addSuffix: false});
};

// Function to extract the file name from a URL
export const getKycFileName = url => url.match(/\/([^/?#]+)(?:[?#]|$)/)[1];

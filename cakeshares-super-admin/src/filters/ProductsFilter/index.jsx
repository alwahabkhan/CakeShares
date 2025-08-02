/* eslint-disable jsx-a11y/no-onchange */
import React, { useState, useMemo, useRef, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { StyledTableHeader } from './ProductsFilter.Styles';
import Field from '@/components/molecules/Field'; // Importing custom Field component
import { CiSearch } from 'react-icons/ci'; // Importing search icon
import Button from '../../components/atoms/Button'; // Importing Button component
import Image from 'next/image'; // Importing Image component for displaying images
import Select from '../../components/atoms/Select'; // Importing custom Select component
import debounce from 'lodash/debounce'; // Importing debounce utility for efficient search filtering
import SelectRangeModal from '@/components/atoms/SelectRangeModal'; // Importing date range modal component
import CenterModal from '@/components/molecules/Modal/CenterModal'; // Importing center modal component
import { format } from 'date-fns'; // Importing date formatting function

function ProductsFilter({
  tableHeading,
  placeholder,
  btnText,
  btnWidth,
  btnType,
  btnImg,
  openModal,
  iconImg,
  buyerSellerTabs,
  manageProductsTabs,
  tab,
  setTab,
  onChangeFilters,
  ProductsDetailSelect,
  PayoutTable,
  // openDateModal,
}) {
  // Setting up state variables for the component
  const [startDate, setStartDate] = useState(null); // State to track the start date
  const [endDate, setEndDate] = useState(null); // State to track the end date
  const [searchText, setSearchText] = useState(''); // State to track the search input
  const debounceRef = useRef(0); // Ref to manage debounce state
  const [dateModal, setDateModal] = useState(false); // State to manage visibility of date modal
  const [selectedStatus, setSelectedStatus] = useState(null); // State to track selected status
  const [selectedKyc, setSelectedKyc] = useState(null); // State to track selected KYC level

  // Memoized function to handle search text filtering with debounce to avoid excessive API calls
  const onSearchCallText = useMemo(
    () =>
      debounce(value => {
        debounceRef.current += 1; // Incrementing debounce reference to ensure the latest value is used
        const LocalRef = debounceRef.current;
        setTimeout(() => {
          if (LocalRef === debounceRef.current) { // Checking if it's the most recent debounced value
            onChangeFilters({ searchText: value }); // Passing the search text to the parent component
          }
        }, 1);
      }, 300), // Applying a 300ms delay for debouncing the search input
    [],
  );

  // Function to handle tab switching
  function handleTabs(index) {
    setTab(index); // Updating the active tab index
  }

  // Data arrays for dropdown options (e.g., KYC levels, status options)
  const kycData = [
    { value: '', label: 'All' },
    { value: 0, label: 'Level 0' },
    { value: 1, label: 'Level 1' },
    { value: 2, label: 'Level 2' },
    { value: 3, label: 'Level 3' },
  ];

  const statusDataSeller = [
    { value: '', label: 'All' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Active', label: 'Active' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Suspended', label: 'Suspended' },
  ];

  const statusDataBuyer = [
    { value: '', label: 'All' },
    { value: 'Active', label: 'Active' },
    { value: 'Suspended', label: 'Suspended' },
  ];

  const accountTypeData = [
    { value: '', label: 'All' },
    { value: 'Individual', label: 'Individual Seller' },
    { value: 'Company', label: 'Company Seller' },
  ];

  const productStatusData = [
    { value: '', label: 'All' },
    { value: 'approved', label: 'Approved' },
    { value: 'pending', label: 'Pending' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'funded', label: 'Funded' },
  ];

  const productAccountTypeData = [
    { value: '', label: 'All' },
    { value: 'Admin', label: 'Super Admin' },
    { value: 'Individual', label: 'Individual Seller' },
    { value: 'Company', label: 'Company Seller' },
  ];

  const payoutStatus = [
    { value: '', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'completed', label: 'Completed' },
  ];

  const payoutUserAccType = [
    { value: '', label: 'All' },
    { value: 'Individual', label: 'Individual Seller' },
    { value: 'Company', label: 'Company Seller' },
    { value: 'Buyer', label: 'Buyer' },
  ];

  // Effect hook to reset selected status and KYC level when tab changes
  useEffect(() => {
    setSelectedStatus(null); // Resetting selected status
    setSelectedKyc(null); // Resetting selected KYC level
  }, [tab]); // Running this effect when the `tab` state changes


  return (
  <>
    {/* Table header section */}
    <StyledTableHeader>
      <div className="head">
        
        {/* Conditional rendering for table heading */}
        {tableHeading && <strong className="table-heading">{tableHeading}</strong>}
        
        {/* Buyer/Seller tabs section */}
        {buyerSellerTabs && (
          <div className="btn-holder">
            <button
              className={tab === 1 ? 'active' : ''} // Check if tab is active
              onClick={() => {
                handleTabs(1);  // Handle tab click
                onChangeFilters({
                  page: 1,
                  itemsPerPage: 10,
                  startDate: '',
                  endDate: '',
                  searchText: '',
                  type: 'Buyer',  // Set filters for Buyer tab
                  kycLevel: '',
                  status: '',
                  accType: '',
                });
              }}>
              Buyer
            </button>
            <button
              className={tab === 2 ? 'active' : ''} // Check if tab is active
              onClick={() => {
                handleTabs(2);  // Handle tab click
                onChangeFilters({
                  page: 1,
                  itemsPerPage: 10,
                  startDate: '',
                  endDate: '',
                  searchText: '',
                  type: 'Seller',  // Set filters for Seller tab
                  kycLevel: '',
                  status: '',
                  accType: '',
                });
              }}>
              Seller
            </button>
          </div>
        )}
        
        {/* Manage products tabs section */}
        {manageProductsTabs && (
          <div className="btn-holder">
            <button
              className={tab === 1 ? 'active' : ''} // Check if tab is active
              onClick={() => {
                handleTabs(1);  // Handle tab click
                setStartDate(null); // Reset date filters
                setEndDate(null);
                onChangeFilters({
                  page: 1,
                  startDate: '',
                  endDate: '',
                  searchText: '',
                  section: 'Investments',  // Set filters for Investments tab
                  status: '',
                  accType: '',
                });
              }}>
              Investments
            </button>
            <button
              className={tab === 2 ? 'active' : ''} // Check if tab is active
              onClick={() => {
                handleTabs(2);  // Handle tab click
                setStartDate(null); // Reset date filters
                setEndDate(null);
                onChangeFilters({
                  page: 1,
                  startDate: '',
                  endDate: '',
                  searchText: '',
                  section: 'Products',  // Set filters for Products tab
                  status: '',
                  accType: '',
                });
              }}>
              Products
            </button>
          </div>
        )}
        
        {/* Action buttons and filters section */}
        <div className="actions">
          {/* Buyer/Seller tabs filter */}
          {buyerSellerTabs && (
            <>
              {/* KYC filter */}
              <div className="select-holder">
                <Select
                  placeholder="Select KYC"
                  value={selectedKyc}
                  onChange={({ target: { value } }) => {
                    setSelectedKyc(value);
                    onChangeFilters({ kycLevel: value?.value });  // Apply KYC filter
                  }}
                  options={kycData} // Options for KYC
                  labelReverse
                />
              </div>
              
              {/* Status filter */}
              <div className="select-holder">
                <Select
                  placeholder="Select Status"
                  value={selectedStatus}
                  onChange={({ target: { value } }) => {
                    setSelectedStatus(value);
                    onChangeFilters({ status: value?.value });  // Apply Status filter
                  }}
                  options={tab === 2 ? statusDataSeller : statusDataBuyer} // Different options for Seller/Buyer tab
                />
              </div>
              
              {/* Account type filter for Seller tab */}
              {tab === 2 && (
                <div className="select-holder">
                  <Select
                    placeholder="Select Account type"
                    onChange={({ target: { value } }) => {
                      onChangeFilters({ accType: value?.value });  // Apply Account Type filter
                    }}
                    options={accountTypeData} // Account type options
                  />
                </div>
              )}
            </>
          )}
          
          {/* Manage products tabs filter */}
          {manageProductsTabs && tab === 2 && (
            <>
              {/* Account type filter for Products tab */}
              <div className="select-holder">
                <Select
                  placeholder="Select Account Type"
                  onChange={({ target: { value } }) => {
                    onChangeFilters({ accType: value?.value });  // Apply Account Type filter
                  }}
                  options={productAccountTypeData} // Product account type options
                />
              </div>
              
              {/* KYC filter for Products tab */}
              <div className="select-holder">
                <Select
                  placeholder="Select KYC"
                  value={selectedKyc}
                  onChange={({ target: { value } }) => {
                    setSelectedKyc(value);
                    onChangeFilters({ kycLevel: value?.value });  // Apply KYC filter
                  }}
                  options={kycData} // KYC options
                  labelReverse
                />
              </div>
              
              {/* Status filter for Products tab */}
              <div className="select-holder">
                <Select
                  placeholder="Select Status"
                  onChange={({ target: { value } }) => {
                    onChangeFilters({ status: value?.value });  // Apply Status filter
                  }}
                  options={productStatusData} // Product status options
                />
              </div>
            </>
          )}
          
          {/* Products Detail filter */}
          {ProductsDetailSelect && (
            <div className="select-holder">
              <Select
                placeholder="Select Account Type"
                onChange={({ target: { value } }) => {
                  onChangeFilters({ status: value?.value });  // Apply Account Type filter
                }}
                options={productStatusData} // Product status options
              />
            </div>
          )}
          
          {/* Payout table filters */}
          {PayoutTable && (
            <>
              <div className="select-holder">
                <Select
                  placeholder="Select User Type"
                  onChange={({ target: { value } }) => {
                    onChangeFilters({ userAccType: value?.value });  // Apply User Type filter
                  }}
                  options={payoutUserAccType} // Payout user account type options
                />
              </div>
              <div className="select-holder">
                <Select
                  placeholder="Select Status"
                  onChange={({ target: { value } }) => {
                    onChangeFilters({ status: value?.value });  // Apply Status filter
                  }}
                  options={payoutStatus} // Payout status options
                />
              </div>
            </>
          )}
          
          {/* Placeholder search input */}
          {placeholder && (
            <div className="item">
              <div className="Search">
                <Field
                  type="search"
                  rounded
                  sm
                  name="search"
                  placeholder={placeholder}
                  suffix={<CiSearch className="icon" />} // Search icon
                  onChange={({ target: { value } }) => {
                    setSearchText(value);
                    onSearchCallText(value.trim());  // Trigger search on text change
                  }}
                />
              </div>
            </div>
          )}
          
          {/* Button with optional image */}
          {btnText && (
            <Button rounded width={btnWidth ? btnWidth : '100%'} variant={btnType} onClick={openModal}>
              {btnText}
              {btnImg && <Image src={btnImg} alt="btnImg" />} {/* Button image */}
            </Button>
          )}
          
          {/* Icon image for opening modal */}
          {iconImg && (
            <div className="icon-div" onClick={() => setDateModal(true)}>
              <Image src={iconImg} alt="iconImg" /> {/* Icon image */}
            </div>
          )}
        </div>
      </div>
    </StyledTableHeader>
    
    {/* Date Range Modal */}
    <CenterModal open={dateModal} setOpen={setDateModal} width="666" padding={'30px'} title="Select Range">
      <SelectRangeModal
        startDate={startDate}
        endDate={endDate}
        onChange={dates => {
          const [start, end] = dates?.target?.value;
          setStartDate(start);
          setEndDate(end);
        }}
        onApplyDate={() => {
          if (startDate && endDate) {
            onChangeFilters({
              startDate: format(new Date(startDate), 'yyyy-MM-dd'),
              endDate: format(new Date(endDate), 'yyyy-MM-dd'),
            });
            setDateModal(false);
          }
        }}
        onClearDate={() => {
          setStartDate(null);
          setEndDate(null);
          if (startDate && endDate) {
            onChangeFilters({
              startDate: '',
              endDate: '',
            });
          }
        }}
        setDateModal={setDateModal}
      />
    </CenterModal>
  </>
);
}

export default ProductsFilter;

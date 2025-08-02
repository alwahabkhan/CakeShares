import React from 'react';
import Image from 'next/image';
import Button from '@/components/atoms/Button';
import popularIcon from '../../../../../public/assets/popular-icon.svg';
import AddMoney from '../AddMoney';
import ModalContainer from '@/components/molecules/ModalContainer';
import { StyledUserDetailModal } from '../UserDetailModal/UserDetailModal.styles';
import declineIcon from '../../../../../public/assets/decline-icon.svg';
import DeclineModal from '../../DeclineModal';
import { formatNumber } from '@/helpers/common';
import KycRequest from '../KycRequest';

const SellerDetailModal = ({
  user,
  setSellerPropertiesModal,
  setMoneyAdded,
  handleConfirmActivate,
  setMoneyAddedMessage,
  setkycApproved,
  setkycDecline,
  setApprovedorDeclinedKycLevel
}) => {
  console.log(user)
  return (
    <StyledUserDetailModal>
      <span className="heading">Personal Info:</span>
      <div className="product-info">
        <div className="col">
          <span className="heading">Full Name:</span>
          <span className="text">{user?.fullName}</span>
        </div>
        <div className="col">
          <span className="heading">Username:</span>
          <span className="text">{user?.username}</span>
        </div>
        <div className="col">
          <span className="heading">Email Address:</span>
          <span className="text">{user?.email}</span>
        </div>
      </div>
      <div className="col-holder">
        <div className="col">
          <div className="head">
            <span className="heading">{user?.isIndividualSeller ? 'KYC' : 'KYB '} Info:</span>
            <div className="button">
              <span>Level {user?.kycLevel}</span>
            </div>
          </div>
          <div className="content">
            <div>
              <span className="heading">Request For:</span>
              <span className="text">Level: {user?.kycRequestLevel || 'None'}</span>
            </div>
            <div>
              <span className="heading">Actions</span>
              <ModalContainer
                lg
                width={673}
                title="KYC Info"
                btnComponent={({ onClick }) => (
                  <Button
                    disable={!user?.isKycRequested}
                    onClick={onClick}
                    variant="success"
                    $custom>
                    Check Details
                  </Button>
                  // <button disabled={!user?.isKycRequested} type="button" className="btn file" onClick={onClick}>
                  //   <span className="circle" />
                  //   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 17 17" fill="none">
                  //     <g clipPath="url(#clip0_1619_29943)">
                  //       <path
                  //         d="M12.5422 1.44448L8.31329 0.0344044C8.17483 -0.0117123 8.02515 -0.0117123 7.88669 0.0344044L3.65714 1.44448C2.9849 1.66794 2.40017 2.09754 1.986 2.67226C1.57184 3.24699 1.34929 3.9376 1.34999 4.646V8.09998C1.34999 13.205 7.55999 16.0245 7.82594 16.1419C7.91222 16.1803 8.00558 16.2001 8.09999 16.2001C8.1944 16.2001 8.28776 16.1803 8.37404 16.1419C8.63999 16.0245 14.85 13.205 14.85 8.09998V4.646C14.8506 3.93752 14.628 3.24684 14.2137 2.67211C13.7994 2.09738 13.2145 1.66782 12.5422 1.44448ZM8.09999 12.825C7.96649 12.825 7.83599 12.7854 7.72498 12.7112C7.61398 12.6371 7.52746 12.5316 7.47637 12.4083C7.42528 12.285 7.41192 12.1492 7.43796 12.0183C7.46401 11.8874 7.5283 11.7671 7.6227 11.6727C7.7171 11.5783 7.83737 11.514 7.96831 11.488C8.09924 11.4619 8.23496 11.4753 8.3583 11.5264C8.48164 11.5775 8.58706 11.664 8.66123 11.775C8.7354 11.886 8.77499 12.0165 8.77499 12.15C8.77499 12.329 8.70388 12.5007 8.57729 12.6273C8.4507 12.7539 8.27901 12.825 8.09999 12.825ZM8.77499 9.44998C8.77499 9.629 8.70388 9.80069 8.57729 9.92728C8.4507 10.0539 8.27901 10.125 8.09999 10.125C7.92097 10.125 7.74928 10.0539 7.6227 9.92728C7.49611 9.80069 7.42499 9.629 7.42499 9.44998V4.04998C7.42499 3.87096 7.49611 3.69927 7.6227 3.57268C7.74928 3.4461 7.92097 3.37498 8.09999 3.37498C8.27901 3.37498 8.4507 3.4461 8.57729 3.57268C8.70388 3.69927 8.77499 3.87096 8.77499 4.04998V9.44998Z"
                  //         fill={user?.isKycRequested ? '#419400' : 'grey'}
                  //       />
                  //     </g>
                  //     <defs>
                  //       <clipPath id="clip0_1619_29943">
                  //         <rect width="16.2" height="16.2" fill="white" />
                  //       </clipPath>
                  //     </defs>
                  //   </svg>
                  // </button>
                )}
                content={({ onClose }) => (
                  <KycRequest
                    user={user}
                    setkycApproved={setkycApproved}
                    setkycDecline={setkycDecline}
                    setApprovedorDeclinedKycLevel={setApprovedorDeclinedKycLevel}
                  />
                )}
              />
              {/* <Button
                // disable={!user?.isKycRequested} 
                variant="success"
                $custom>
                Check Details
              </Button> */}
            </div>
          </div>
        </div>
        <div className="col col-2">
          <span className="heading">Wallet Balance Info:</span>
          <div className="content">
            <div>
              <span className="heading">Total Balance:</span>
              <span className="text">$ {formatNumber(user?.wallet) || '0.00'}</span>
            </div>
            <div>
              <span className="heading">Actions</span>
              <ModalContainer
                width={600}
                title="Add Money to Wallet"
                btnComponent={({ onClick }) => (
                  <Button
                    disable={!user?.isVerified || user?.requestPaymentWallet?.length > 0}
                    variant="success"
                    $custom
                    onClick={onClick}>
                    Add Balance
                  </Button>
                )}
                content={({ onClose }) => (
                  <AddMoney
                    id={user?._id}
                    currentBalance={user?.wallet}
                    setMoneyAdded={setMoneyAdded}
                    setMoneyAddedMessage={setMoneyAddedMessage}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>
      <span className="heading">Seller’s Products Categories Info:</span>
      <div className="product-info inheritance-info">
        {user?.uniqueSellerCategories && user?.uniqueSellerCategories?.length > 0 ? (
          user?.uniqueSellerCategories?.map((ele, index) => (
            <div key={ele?._id} className="col" onClick={() => setSellerPropertiesModal(true)}>
              <figure className="img-holder">
                <Image src={ele?.icon || popularIcon} alt="property-icon" width={30} height={30} />
              </figure>
              <span className="text">{ele?.name}</span>
            </div>
          ))
        ) : (
          <span>No Categories Available</span>
        )}
      </div>
      {user?.isVerified === false && user?.status === 'Pending' && (
        <div className="btn-holder">
          <Button
            onClick={() => {
              handleConfirmActivate(user?._id, 'Approve');
            }}
            variant="success"
            custom
            xsCustom>
            Approve
          </Button>
          <ModalContainer
            width={500}
            title={<Image src={declineIcon} alt="declineIcon" />}
            btnComponent={({ onClick }) => (
              <Button variant="danger" custom xsCustom onClick={onClick}>
                Decline
              </Button>
            )}
            content={({ onClose }) => <DeclineModal type="User" onClose={onClose} id={user?._id} />}
          />
        </div>
      )}
      {user?.status === 'Suspended' && (
        <div className="btn-holder">
          <Button
            onClick={() => {
              handleConfirmActivate(user?._id, 'Approve');
            }}
            variant="success"
            custom
            xsCustom>
            Unsuspend
          </Button>

        </div>
      )}
    </StyledUserDetailModal>
  );
};

export default SellerDetailModal;

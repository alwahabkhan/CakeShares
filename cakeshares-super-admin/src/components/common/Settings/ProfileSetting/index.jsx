import { AuthContext } from '@/context/authContext';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { GrNext } from 'react-icons/gr';
import { RxCross2, RxHamburgerMenu } from 'react-icons/rx';
import { useContextHook } from 'use-context-hook';
import userImage from '../../../../../public/assets/user-img.png';
import PersonalInfo from '../PersonalInfo';
import UpdatePassword from '../UpdatePassword';
import { StyledProfileSetting } from './ProfileSetting.styles';

const ProfileSetting = () => {
  const { user } = useContextHook(AuthContext, v => ({
    user: v.user,
  }));
  const [tab, setTab] = useState(1);
  const handleTabs = index => {
    setTab(index);
  };
  const [profilePicture, setProfilePicture] = useState(user.profilePicture);
  const [toggle, setToggle] = useState(false);
  useEffect(() => {
    setProfilePicture(user.profilePicture)
  }, [user])
  
  return (
    <StyledProfileSetting toggle={toggle}>
      <div className="hamburger">
        {toggle ? (
          <RxCross2 onClick={() => setToggle(false)} size={20} />
        ) : (
          <RxHamburgerMenu onClick={() => setToggle(true)} size={20} />
        )}
      </div>
      <div className="side-bar">
        <div className="img-holder">
          {/* <img style={{
            height:120,
            width:120,
            borderRadius:'50%'
          }} src={user?.profilePicture != 'undefined' && user?.profilePicture != undefined
            ? user?.profilePicture
            : userImage}/> */}
          <Image
            // src={profilePicture}
            src={typeof profilePicture == 'object' ? URL.createObjectURL(profilePicture) : profilePicture}
            alt="userImage"
            width={120}
            height={120}
          />
        </div>
        <span className="name">{user?.fullName}</span>
        <span className="email">{user?.email}</span>
        <div
          className={tab === 1 ? 'tab active' : 'tab'}
          onClick={() => {
            handleTabs(1), setToggle(false);
          }}>
          <span>Personal Info</span>
          <GrNext />
        </div>
        <div
          className={tab === 2 ? 'tab active' : 'tab'}
          onClick={() => {
            handleTabs(2), setToggle(false);
          }}>
          <span>Change Password</span>
          <GrNext />
        </div>
      </div>
      <div className="tab-content">
        {tab === 1 && (
          <span>
            <PersonalInfo user={user} profilePicture={profilePicture} setProfilePicture={setProfilePicture} />
          </span>
        )}
        {tab === 2 && (
          <span>
            <UpdatePassword user={user} />
          </span>
        )}
      </div>
    </StyledProfileSetting>
  );
};

export default ProfileSetting;

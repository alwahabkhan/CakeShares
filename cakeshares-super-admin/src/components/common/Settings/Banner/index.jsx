import React, { useEffect, useState } from 'react';
import { StyledBanner } from './Banner.styles';
import { MdModeEditOutline } from 'react-icons/md';
import adminService from '@/services/adminService';
import { useContextHook } from 'use-context-hook';
import { AuthContext } from '@/context/authContext';
import Toast from '@/components/molecules/Toast';

const Banner = () => {
  const { user } = useContextHook(AuthContext, v => ({
    user: v.user,
  }));
  const [bgImage, setBgImage] = useState(user.banner);
  const { fetchUser,setUser } = useContextHook(AuthContext, v => ({
      fetchUser: v.fetchUser,
      // setUser:v.setUser
    }));
  // const handleImageChange = e => {
  //   const file = e.target.files[0];
  //   if (file) {
  //     const reader = new FileReader();
  //     reader.onloadend = () => {
  //       setBgImage(reader.result);
  //     };
  //     reader.readAsDataURL(file);
  //   }
  // };
  useEffect(()=>{
    setBgImage(user.banner)
  },[user])
  const handleImageChange = async e => {
    const file = e.target.files[0];
    console.log(e.target.files)
    if(!file) return
    try {
      if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
              setBgImage(reader.result);
            };
            reader.readAsDataURL(file);
          }
      const formDataToSend = new FormData();
      formDataToSend.append('banner', file);
      let response = await adminService.updateAdminBanner(user._id, formDataToSend);
      console.log(response)
      setBgImage(response.result)
      // setUser({...user,banner:response.result})
    } catch (error) {
      Toast({
        type: 'error',
        message: error.message,
      });
    } finally {
      // fetchUser();
    }
  };
  return (
    <StyledBanner bgImage={ bgImage}>
      <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} id="file-input" />
      <label htmlFor="file-input" className="file-input-label">
        <div className="change-banner">
          <span>Change Banner</span>
          <div className="icon-holder">
            <MdModeEditOutline />
          </div>
        </div>
      </label>
    </StyledBanner>
  );
};

export default Banner;

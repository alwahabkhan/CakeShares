import React, { useState } from 'react';
import { CardWrapper } from './card.style';
import Image from 'next/image';
import { FaHeart } from "react-icons/fa"; // Import heart icon
import people from '../../../_assets/people.png';
import ProgressBar from '@ramonak/react-progress-bar';
import wishlistService from '@/services/wishlistService';
import { AuthContext } from '@/context/authContext';
import { useContextHook } from 'use-context-hook';

const calculatePercentage = (valueRaised, assetValue) => {
  if (assetValue === 0 || !valueRaised) return '0.00';
  return ((valueRaised / assetValue) * 100).toFixed(2);
};

const Card = ({ Cardimage, c_data }) => {
  const [liked, setLiked] = useState(false); // Like state
  const { user } = useContextHook(AuthContext, v => ({
    user: v.user,
  }));
  const percentage = calculatePercentage(c_data?.valueRaised, c_data?.assetValue);
  // const toggleLike = (event, productId) => {
  //   event.stopPropagation(); // Prevents click from tr
  //   setLiked((prev) => !prev);
  //   console.log(c_data)
  //   // wishlistService.addToWishlist(productId, user.id)
  // };

  const toggleLike = (event) => {
    event.stopPropagation();
    setLiked((prev) => !prev);

    if (user) {
      wishlistService.addToWishlist(c_data?.id, user.id);
    } else {
      console.log("User not logged in");
    }
  };
  return (
    <CardWrapper>
      <div className="card">
        <div className="image-div">
          <Image src={Cardimage} alt="card-image" width={300} height={300} />
          {/* ✅ Wishlist Heart Icon */}
          {/* <FaHeart
            onClick={toggleLike}
            className={`absolute top-3 right-3 text-2xl cursor-pointer z-20 ${c_data.isInWishlist ? "text-red-500" : "text-transparent border-white border-2"}`}
          /> */}
          <div className="tagWrapper">
            <div className="tag">{c_data?.investmentType?.name || c_data?.investmentType}</div>
          </div>
        </div>
        {user._id && <FaHeart style={{
          color: c_data.isInWishlist ? 'red' : 'white ',
          position: 'absolute',
          top: '8%',
          right: '8%',
          zIndex: '20',
          height: '25px',
          width: '25px'
        }} className={c_data.isInWishlist ? "liked" : "unliked"} />}
        <div className="decription">
          <div className="title-div">
            <div className="productNameWrapper">
              <span className="producName">{c_data?.productName}</span>
            </div>
            <div className="details">
              <Image src={people} alt="people" />
              <span className="currentBackers">{c_data?.currentBackers}</span>
              {c_data?.currentBackers === 0 ? '0%' : `${percentage}%`} - {c_data?.assetValue}
            </div>
          </div>

          <div className="progress">
            <ProgressBar
              completed={c_data?.currentBackers === 0 ? 0 : Math.ceil(percentage)}
              bgColor="#408F8C"
              height="5px"
              borderRadius="60px"
              isLabelVisible={false}
              labelColor="#D9D9D9"
            />
          </div>
        </div>
      </div>
    </CardWrapper>
  );
};

export default Card;

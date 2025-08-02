import React, { useEffect, useState } from "react";
import wishlistService from "@/services/wishlistService";
import { useContextHook } from 'use-context-hook';
import Card from "@/components/atoms/card";
import { AuthContext } from "@/context/authContext";
import { Grid } from "@mui/material";
import Link from "next/link";

const Wishlist = () => {
    const { isLoggedIn, user } = useContextHook(AuthContext, v => ({
        isLoggedIn: v.isLoggedIn,
        user: v.user,
    }));
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch Wishlist Items
    useEffect(() => {
        console.log("User before API call:", user);
        if (!user || !user._id) return;

        const fetchWishlist = async () => {
            try {
                setLoading(true);
                const res = await wishlistService.fetchWishlist(user._id);
                setWishlist(res?.wishlist || []);
            } catch (error) {
                console.error("Failed to fetch wishlist", error);
            } finally {
                setLoading(false);
            }
        };

        fetchWishlist();
    }, [user]);

    // Remove from Wishlist
    const handleRemoveFromWishlist = async (productId) => {
        try {
            await wishlistService.removeFromWishlist(productId, user._id);
            setWishlist((prev) => prev.filter((item) => item._id !== productId));
        } catch (error) {
            console.error("Failed to remove from wishlist", error);
        }
    };

    return (
        <div style={{ paddingTop: '45px' }}>
            <h2>My Wishlist</h2>
            {loading ? (
                <p>Loading...</p>
            ) : wishlist.length > 0 ? (
                <Grid container spacing={4} style={{ paddingTop: '25px' }}>
                    {wishlist.map((product) => (
                        <Grid item xs={12} sm={12} md={4} lg={3}>
                            <Link href={`/products/${product.productId?._id}`}>
                                <Card
                                    key={product._id}
                                    Cardimage={product.productId?.media?.length > 0 ? product.productId?.media[0] : "/default-image.jpg"}
                                    c_data={product.productId}
                                    isWishlistItem={true}
                                    onUnlike={() => handleRemoveFromWishlist(product._id)}
                                />
                            </Link>
                        </Grid>
                    ))}

                </Grid>
            ) : (
                <p>No items in your wishlist.</p>
            )}
        </div>
    );
};

export default Wishlist;

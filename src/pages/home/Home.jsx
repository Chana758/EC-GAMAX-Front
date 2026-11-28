import React from "react";
import AnnouncementBar from "../../components/layout/AnnouncementBar";
import HeroSection from "../../components/home/HeroSection";
import FeatureSection from "../../components/home/FeatureSection";
import FeaturedProducts from "../../components/home/FeaturedProducts";
import RecentlyViewed from "../../components/home/RecentlyViewed";
import FAQPreview from "../../components/home/FAQPreview";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";

import DEFAULT_BANNERS from "../../components/home/defaultBanners";
import useBanners from "../../hooks/useBanners";

const Home = () => {
  // Slides from the admin's Banners page; the built-in ones if there are none (or the API is down)
  const { banners, isLoading } = useBanners();
  const slides = banners.length > 0 ? banners : DEFAULT_BANNERS;

  return (
    <div className="w-full bg-[#fbfbfb]">
      {/* Shipping text uses the shared constant so it matches cart/FAQ */}
      <AnnouncementBar
        text={`🎮 Genuine Products With Official Warranty 🚛 Free Delivery in Cambodia Over $${FREE_SHIPPING_THRESHOLD} 💳 Pay With KHQR or Cash on Delivery`}
      />

      <HeroSection slides={slides} loading={isLoading} />

      <FeatureSection />

      <FeaturedProducts
        subtitle="Just Landed"
        title="New"
        highlight="Arrivals"
        mode="new"
        viewAllLink="/category/all"
      />

      <RecentlyViewed />

      <FeaturedProducts
        subtitle="Hand Picked"
        title="Best"
        highlight="Sellers"
        mode="best"
        viewAllLink="/category/all"
      />

      <FeaturedProducts
        subtitle="Save More"
        title="Top"
        highlight="Deals"
        mode="deals"
        viewAllLink="/deals"
      />

      <FAQPreview />
    </div>
  );
};

export default Home;
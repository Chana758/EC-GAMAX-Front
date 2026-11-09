import React from "react";
import AnnouncementBar from "../../components/layout/AnnouncementBar";
import HeroSection from "../../components/home/HeroSection";
import FeatureSection from "../../components/home/FeatureSection";
import FeaturedProducts from "../../components/home/FeaturedProducts";
import RecentlyViewed from "../../components/home/RecentlyViewed";
import FAQPreview from "../../components/home/FAQPreview";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";

import Banner2 from "../../assets/Images/Benner2.jpg";
import Banner3 from "../../assets/Images/Benner12.jpg";
import Banner4 from "../../assets/Images/Benner4.jpg";
import Banner5 from "../../assets/Images/Benner10.jpg";
import Banner6 from "../../assets/Images/Benner6.jpg";
import Banner7 from "../../assets/Images/Benner7.jpg";
import Banner8 from "../../assets/Images/Benner11.jpg";

const HERO_IMAGES = [Banner2, Banner8, Banner3, Banner5, Banner4, Banner7, Banner6];

const Home = () => {
  return (
    <div className="w-full bg-[#fbfbfb]">
      {/* Shipping text uses the shared constant so it matches cart/FAQ */}
      <AnnouncementBar
        text={`🎮 Genuine Products With Official Warranty 🚛 Free Delivery in Cambodia Over $${FREE_SHIPPING_THRESHOLD} 💳 Pay With KHQR, ABA PayWay or Cash on Delivery`}
      />

      <HeroSection images={HERO_IMAGES} />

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
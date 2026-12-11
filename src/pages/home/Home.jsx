import React, { useEffect, useState } from "react";
import AnnouncementBar from "../../components/layout/AnnouncementBar";
import HeroSection from "../../components/home/HeroSection";
import PromoCoupon from "../../components/home/PromoCoupon";
import FeatureSection from "../../components/home/FeatureSection";
import FeaturedProducts from "../../components/home/FeaturedProducts";
import RecentlyViewed from "../../components/home/RecentlyViewed";
import FAQPreview from "../../components/home/FAQPreview";
import DEFAULT_BANNERS from "../../components/home/defaultBanners";
import useBanners from "../../hooks/useBanners";
import couponApi from "../../api/couponApi";

const Home = () => {
  // Slides from the admin's Banners page; the built-in ones if there are none (or the API is down)
  const { banners, isLoading } = useBanners();
  const slides = banners.length > 0 ? banners : DEFAULT_BANNERS;

  // The coupon to advertise; the server returns null once it can't be used
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    couponApi.promo().then(setCoupon).catch(() => setCoupon(null));
  }, []);

  return (
    <div className="w-full bg-[#fbfbfb]">
      <AnnouncementBar />

      {/* Coupon text floats on top of the banner slides */}
      <div className="relative">
        <HeroSection slides={slides} loading={isLoading} />
        <PromoCoupon coupon={coupon} />
      </div>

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
import { useEffect, useState } from "react";
import bannerApi from "../api/bannerApi";

// Home page slides from GET /api/v1/banners.
// The last answer is kept, so coming back to Home shows the slides at once
// while a fresh list is asked for (an admin may have changed them meanwhile).
let lastBanners = null;

const useBanners = () => {
  const [banners, setBanners] = useState(lastBanners);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    bannerApi
      .list()
      .then((data) => {
        lastBanners = data;
        if (alive) setBanners(data);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  return { banners: banners ?? [], isLoading: banners === null && !failed, failed };
};

export default useBanners;

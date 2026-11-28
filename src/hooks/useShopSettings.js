import { useEffect, useState } from "react";
import orderApi from "../api/orderApi";

// Delivery fees per province + payment methods, from GET /api/v1/settings.
// Loaded once per page load and shared by every component that asks.
let cached = null;
let pending = null;

const load = () => {
  if (!pending) {
    pending = orderApi
      .settings()
      .then((data) => (cached = data))
      .catch((err) => {
        pending = null; // try again next time
        throw err;
      });
  }
  return pending;
};

const useShopSettings = () => {
  const [settings, setSettings] = useState(cached);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cached) return;
    let alive = true;
    load()
      .then((data) => alive && setSettings(data))
      .catch((err) => alive && setError(err));
    return () => {
      alive = false;
    };
  }, []);

  const getProvince = (name) => settings?.provinces.find((p) => p.name === name);

  return { settings, isLoading: !settings && !error, error, getProvince };
};

// After staff change a setting (e.g. the riel rate): the next page that asks loads it again
export const forgetShopSettings = () => {
  cached = null;
  pending = null;
};

export default useShopSettings;

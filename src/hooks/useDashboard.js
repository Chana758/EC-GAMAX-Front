import { useEffect, useState } from "react";
import dashboardApi from "../api/dashboardApi";

// Loads the dashboard numbers once when the page opens.
const useDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    dashboardApi
      .get()
      .then((result) => alive && setData(result))
      .catch((err) => alive && setError(err));
    return () => {
      alive = false;
    };
  }, []);

  return { data, error, isLoading: !data && !error };
};

export default useDashboard;
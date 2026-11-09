import React from "react";
import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import Button from "../components/common/Button";

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-[#fbfbfb]">
    <p className="text-orange-600 font-black uppercase tracking-[0.4em] text-[10px] mb-4">
      Error 404
    </p>
    {/* font-[1000] -> font-black */}
    <h1 className="text-6xl md:text-8xl font-black italic text-gray-900 tracking-tighter mb-4">
      LOST<span className="text-orange-600">?</span>
    </h1>
    <p className="text-gray-500 font-medium mb-10 max-w-sm">
      The page you're looking for doesn't exist or has been moved.
    </p>
    <Link to="/">
      <Button variant="primary" icon={Home} iconPosition="left">
        Back to Home
      </Button>
    </Link>
  </div>
);

export default NotFound;
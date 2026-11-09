import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const HeroSection = ({ images = [] }) => {
  const [current, setCurrent] = useState(0);

  // Auto-advance slider every 5s
  useEffect(() => {
    if (images.length < 2) return;

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  if (!images.length) return null;

  return (
    <section className="relative w-full h-[40vh] md:h-[90vh] overflow-hidden bg-black">
      {/* Background slides */}
      {images.map((img, index) => (
        <div
          key={index}
          aria-hidden={index !== current}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            index === current ? "opacity-100 scale-100" : "opacity-0 scale-105"
          }`}
        >
          <img
            src={img}
            alt={`Hero banner ${index + 1}`}
            loading={index === 0 ? "eager" : "lazy"}
            className="w-full h-full object-cover opacity-60"
          /> 
        </div>
      ))}

      {/* Text overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 pb-14 md:justify-center md:items-center md:text-center md:pb-0">
        <span className="text-orange-500 font-black uppercase tracking-[0.4em] text-[8px] md:text-[12px] mb-2 animate-pulse">
          New Arrival
        </span>

        {/* No overflow-hidden here: italic text gets clipped */}
        <div className="flex justify-center items-center mb-6 md:mb-10 max-w-full">
          <h1 className="typewriter-text text-white text-2xl md:text-6xl font-black italic uppercase leading-none">
            Premium <span className="text-orange-600">Gaming</span> Gear
          </h1>
        </div>

        <Link
          to="/category/all"
          className="w-fit bg-orange-600 text-white px-6 py-2 md:px-8 md:py-3.5 rounded-full font-black uppercase text-[9px] md:text-[13px] tracking-widest hover:bg-white hover:text-black transition-all duration-300"
        >
          Shop Collection
        </Link>
      </div>

      {/* Slide dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrent(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1 transition-all duration-500 rounded-full ${
              i === current ? "w-6 md:w-10 bg-orange-600" : "w-1.5 bg-white/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSection;
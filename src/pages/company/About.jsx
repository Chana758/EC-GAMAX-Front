import React from 'react';
import { Link } from "react-router-dom";
import { Target, Eye, Heart, Users, Github, Facebook, Instagram, ArrowRight } from "lucide-react";
import pic from "../../assets/Images/pc1.jpg";
import SocialLink from "../../components/common/SocialLink";

const VALUES = [
  { title: "Our Mission", desc: "To empower Cambodian gamers with top-tier hardware that enhances their performance and experience.", icon: <Target className="text-orange-600" size={28} /> },
  { title: "Our Vision", desc: "To become the #1 trusted brand for computer enthusiasts and pro-gamers in the Kingdom of Cambodia.", icon: <Eye className="text-orange-600" size={28} /> },
  { title: "Core Values", desc: "Innovation, Quality, and Community. We don't just sell hardware; we build gaming culture.", icon: <Heart className="text-orange-600" size={28} /> },
  { title: "Our Community", desc: "A growing ecosystem of thousands of gamers, streamers, and tech enthusiasts across the country.", icon: <Users className="text-orange-600" size={28} /> },
];


const STATS = [
  { label: "Founded", value: "2024" },
  { label: "Orders Fulfilled", value: "5,000+" },
  { label: "Cities Served", value: "12" },
  { label: "Customer Rating", value: "4.8/5" },
];

const About = () => {
  return (
    <div className="bg-[#fbfbfb] py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-orange-600 font-black uppercase tracking-[0.4em] text-[10px] mb-4 block">
            The GAMMAX Story
          </span>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter text-gray-900 mb-8">
            About <span className="text-orange-600">GAMMAX</span>
          </h1>
          <p className="text-gray-500 leading-relaxed text-lg">
            GAMMAX is Cambodia's premier destination for high-performance gaming gear and professional computer hardware.
            We bridge the gap between pro-level performance and bold, futuristic design.
          </p>
        </div>

        {/* stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20 max-w-3xl mx-auto">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center p-6 bg-white rounded-2xl border border-gray-100">
              <p className="text-2xl md:text-3xl font-black text-orange-600 italic tracking-tighter mb-1">
                {stat.value}
              </p>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-24">
          {VALUES.map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:border-orange-500/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
              <div className="mb-5 bg-orange-50 w-fit p-3.5 rounded-2xl">{item.icon}</div>
              <h3 className="text-base font-black uppercase italic tracking-tighter text-gray-900 mb-3">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* founder credit restyled from a full-width dark hero
            takeover into a standard "meet the team" card — real company
            About pages give the team a supporting section, not the whole
            page's visual centerpiece. */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-12 mb-16">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 mb-8 text-center">
            The Team Behind GAMMAX
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-8 max-w-2xl mx-auto">
            <img
              src={pic}
              alt="Sam Channa"
              className="w-28 h-28 rounded-2xl object-cover shrink-0 border-4 border-orange-50"
            />
            <div className="text-center sm:text-left">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">
                Sam Channa
              </h3>
              <p className="text-orange-600 font-bold text-xs uppercase tracking-widest mb-3">
                Founder & Lead Developer
              </p>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                "Our goal is to create a digital experience that matches the raw power of the hardware we provide — built for speed, reliability, and the Cambodian gaming community."
              </p>
              <div className="flex justify-center sm:justify-start gap-3">
                <SocialLink icon={<Facebook size={16} />} href="https://facebook.com/yourprofile" variant="light" size="w-9 h-9" label="Facebook" />
                <SocialLink icon={<Github size={16} />} href="https://github.com/yourusername" variant="light" size="w-9 h-9" label="GitHub" />
                <SocialLink icon={<Instagram size={16} />} href="https://instagram.com/yourprofile" variant="light" size="w-9 h-9" label="Instagram" />
              </div>
            </div>
          </div>
        </div>

        {/* NEW: closing CTA — standard on About pages, converts a reader
            who's just learned about the brand into a shopper */}
        <div className="bg-gray-950 rounded-[2.5rem] p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-600/10 blur-[100px] rounded-full" />
          <div className="relative z-10">
            <h2 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter text-white mb-4">
              Ready to gear up?
            </h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Explore our full collection of premium gaming hardware, built for serious performance.
            </p>
            <Link to="/category/all">
              <button className="bg-orange-600 hover:bg-orange-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs inline-flex items-center gap-2 transition-all active:scale-95">
                Shop Now <ArrowRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
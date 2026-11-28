import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Text of one home page slide: badge, title, subtitle and button.
// Used by the hero and by the live preview in the admin banner form, so both look the same.

// "Build your *dream* PC" -> the word between stars is orange
const titleParts = (title = "") =>
  title.split(/\*([^*]+)\*/).map((text, i) =>
    i % 2 === 1 ? (
      <span key={i} className="text-[#E55300]">
        {text}
      </span>
    ) : (
      text
    )
  );

const SIZES = {
  full: {
    wrap: "max-w-xl",
    badge: "mb-4 md:mb-5 px-3 py-1 text-[10px] md:text-xs tracking-[0.25em]",
    title: "text-[28px] leading-[1.02] sm:text-4xl md:text-5xl lg:text-6xl md:leading-[0.95]",
    subtitle: "mt-3 md:mt-5 text-sm md:text-lg line-clamp-2 md:line-clamp-none",
    button: "mt-5 md:mt-8 px-6 py-3 md:px-8 md:py-3.5 text-[11px] md:text-sm",
    arrow: 16,
  },
  compact: {
    wrap: "max-w-[62%]",
    badge: "mb-2 px-2 py-0.5 text-[8px] tracking-[0.2em]",
    title: "text-lg sm:text-2xl leading-[0.95]",
    subtitle: "mt-1.5 text-[10px] sm:text-[11px] line-clamp-2",
    button: "mt-3 px-3 py-1.5 text-[8px] sm:text-[9px]",
    arrow: 10,
  },
};

const BannerContent = ({ banner, compact = false, headingLevel = "h2" }) => {
  const Heading = headingLevel;
  const size = compact ? SIZES.compact : SIZES.full;
  const buttonText = banner.button_text || (banner.link ? "Shop now" : "");
  const buttonCls = `group/btn inline-flex w-fit items-center gap-2 rounded-full bg-[#E55300] font-black uppercase tracking-widest text-white shadow-lg shadow-[#E55300]/30 transition-all duration-300 hover:bg-white hover:text-black ${size.button}`;
  const buttonInner = (
    <>
      {buttonText}
      <ArrowRight size={size.arrow} className="transition-transform group-hover/btn:translate-x-1" />
    </>
  );

  return (
    <div className={`flex flex-col items-start ${size.wrap}`}>
      {banner.badge && (
        <span
          className={`inline-flex items-center gap-2 rounded-full border border-[#E55300]/40 bg-[#E55300]/15 font-black uppercase text-[#FF8A3D] ${size.badge}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#E55300]" />
          {banner.badge}
        </span>
      )}

      {/* pr-2: italic letters lean past their box */}
      <Heading className={`pr-2 font-black italic uppercase tracking-tight text-white ${size.title}`}>
        {titleParts(banner.title)}
      </Heading>

      {banner.subtitle && <p className={`max-w-md text-slate-300 ${size.subtitle}`}>{banner.subtitle}</p>}

      {buttonText &&
        (compact || !banner.link ? (
          <span className={buttonCls}>{buttonInner}</span>
        ) : (
          <Link to={banner.link} className={buttonCls}>
            {buttonInner}
          </Link>
        ))}
    </div>
  );
};

export default BannerContent;

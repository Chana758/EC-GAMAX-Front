import React, { useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BannerContent from "./BannerContent";
import { resolveImage } from "../../../utils/mapProduct";

// Home page slider. Slides come from the admin's Banners page (GET /api/v1/banners):
// the picture has no text, the badge / title / button are drawn on top of it.

const SLIDE_MS = 6000; // time on each slide

// Same size while loading and when shown, so the page below does not jump.
// Phones and tablets: the 900 x 1200 picture (3:4), text at the bottom.
// Laptops and up (lg): the 1920 x 800 one at 90% of the screen height (560-900px, never taller
// than 64% of the width), text on the left. The picture is cut on its empty left side when
// needed (85% from the left), so the products always stay in view.
const FRAME =
  "relative w-full overflow-hidden bg-[#05070F] aspect-[3/4] max-h-[85vh] md:max-h-[72vh] lg:aspect-auto lg:h-[clamp(560px,90vh,900px)] lg:max-h-[64vw]";

// prefers-reduced-motion: no autoplay, no fades
const motionQuery =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
const subscribeMotion = (onChange) => {
  motionQuery?.addEventListener("change", onChange);
  return () => motionQuery?.removeEventListener("change", onChange);
};
const prefersReducedMotion = () => motionQuery?.matches ?? false;

const pad = (n) => String(n).padStart(2, "0");

const HeroSection = ({ slides = [], loading = false }) => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const reducedMotion = useSyncExternalStore(subscribeMotion, prefersReducedMotion, () => false);

  if (loading) return <section className={FRAME} aria-busy="true" aria-label="Loading featured offers" />;

  const count = slides.length;
  if (!count) return null;

  const active = current < count ? current : 0; // the list can get shorter after a refresh
  const go = (index) => setCurrent((index + count) % count);
  const next = () => go(active + 1);
  const prev = () => go(active - 1);
  const autoplay = count > 1 && !reducedMotion;

  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (count > 1 && Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  };

  return (
    <section
      className={`group ${FRAME}`}
      aria-roledescription="carousel"
      aria-label="Featured offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
    >
      {/* Pictures (decorative: the text is real text on top) */}
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}`}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
        >
          <picture>
            {slide.mobile_image && (
              <source media="(max-width: 1023px)" srcSet={resolveImage(slide.mobile_image)} />
            )}
            <img
              src={resolveImage(slide.image)}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              className={`h-full w-full object-cover object-[70%_center] lg:object-[85%_center] transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${
                i === active ? "scale-[1.04]" : "scale-100"
              }`}
            />
          </picture>
        </div>
      ))}

      {/* Keeps the text readable on any picture: dark at the bottom on phones/tablets, on the left on laptops */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070F] from-10% via-[#05070F]/70 via-40% to-transparent to-70% lg:bg-gradient-to-r lg:from-[#05070F]/60 lg:from-0% lg:via-[#05070F]/20 lg:via-35% lg:to-transparent lg:to-55%" />

      {/* Text of the current slide (pb: the feature cards below overlap the hero by 24px / 64px) */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl 3xl:max-w-[100rem] items-end px-5 pb-20 md:px-16 md:pb-36 lg:items-center lg:pb-16">
        <div
          key={active}
          aria-live={autoplay && !paused ? "off" : "polite"}
          className="motion-safe:animate-[hero-in_700ms_ease-out_both]"
        >
          <BannerContent banner={slides[active]} headingLevel="h1" />
        </div>
      </div>

      {/* Counter, progress dots and arrows */}
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-7 z-20 md:bottom-[88px]">
          <div className="mx-auto flex max-w-7xl 3xl:max-w-[100rem] items-center justify-between gap-4 px-5 md:px-16">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-black tabular-nums tracking-widest text-white">
                {pad(active + 1)}
                <span className="text-white/40"> / {pad(count)}</span>
              </span>
              <div className="flex">
                {slides.map((slide, i) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === active}
                    className="px-1 py-3"
                  >
                    <span className="relative block h-1 w-6 overflow-hidden rounded-full bg-white/25 md:w-10">
                      {i === active && (
                        // The bar fills in SLIDE_MS; when it is full the next slide comes.
                        // Pausing the bar (hover / focus) also pauses the slider.
                        <span
                          className="absolute inset-0 origin-left rounded-full bg-[#E55300]"
                          style={
                            autoplay
                              ? {
                                  animation: `hero-progress ${SLIDE_MS}ms linear forwards`,
                                  animationPlayState: paused ? "paused" : "running",
                                }
                              : undefined
                          }
                          onAnimationEnd={next}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden gap-2 md:flex">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition-all hover:border-[#E55300] hover:bg-[#E55300]"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition-all hover:border-[#E55300] hover:bg-[#E55300]"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default HeroSection;

import { useEffect, useId, useRef } from "react";
import { revealRegions } from "./brandReveal";
import "./BrandIntro.css";

const imageUrl = "/images/bello-logo.png";

export default function BrandIntro() {
  const maskId = useId().replaceAll(":", "");
  const overlayRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const overlay = overlayRef.current;
    const mark = markRef.current;
    const target = document.querySelector<HTMLImageElement>("[data-brand-logo]");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const params = new URLSearchParams(location.search);
    const replay = params.get("vinheta") === "rever";
    const isReview = import.meta.env.DEV &&
      ["normal", "slow"].includes(params.get("intro-review") ?? "");
    if (isReview && !preference.matches && !location.hash && !root.dataset.brandIntro) {
      root.dataset.brandIntro = "pending";
    }
    const introState = root.dataset.brandIntro;
    if (introState !== "pending" && introState !== "deferred") return;
    if ((!replay && preference.matches) || location.hash) {
      delete root.dataset.brandIntro;
      return;
    }

    const animations: Animation[] = [];
    let disposed = false;
    let completed = false;
    let started = false;

    function clearIntro() {
      completed = true;
      delete root.dataset.brandIntro;
      if (overlay) overlay.hidden = true;
      animations.forEach((animation) => animation.cancel());
    }

    function finish() {
      clearIntro();
      try { sessionStorage.setItem("bello-intro-seen", "1"); } catch { /* Storage is optional. */ }
    }

    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((event) => window.addEventListener(event, finish, { capture: true, passive: true }));
    const onScroll = () => { if (window.scrollY !== 0) finish(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => { if (started) finish(); };
    window.addEventListener("resize", onResize);
    const onPreference = () => { if (!replay && preference.matches) finish(); };
    preference.addEventListener("change", onPreference);

    async function start() {
      if (!overlay || !mark || !target) {
        clearIntro();
        return;
      }
      try {
        await target.decode();
        if (disposed || completed) return;
        const destination = target.getBoundingClientRect();
        if (!destination.width || !destination.height || location.hash || window.scrollY > 0) {
          clearIntro();
          return;
        }
        started = true;
        overlay.hidden = false;
        root.dataset.brandIntro = "active";
        const origin = mark.getBoundingClientRect();
        const scale = destination.width / origin.width;
        const finalTransform = `translate(${destination.left - origin.left}px, ${destination.top - origin.top}px) scale(${scale})`;
        const reviewSpeed = import.meta.env.DEV && params.get("intro-review") === "slow" ? 4 : 1;
        function animate(element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
          const animation = element.animate(frames, { fill: "both", ...options });
          animation.playbackRate = 1 / reviewSpeed;
          animations.push(animation);
          return animation;
        }
        revealRegions.forEach((region) => {
          const element = mark.querySelector(`[data-reveal="${region.id}"]`)!;
          const frames: Keyframe[] = region.sweep ? [
            { opacity: 0, strokeDashoffset: 1 },
            { opacity: 1, strokeDashoffset: 0.98, offset: 0.08 },
            { opacity: 1, strokeDashoffset: 0 },
          ] : [{ opacity: 0 }, { opacity: 1 }];
          animate(element, frames, {
            delay: region.delay, duration: region.duration, easing: "ease-in-out",
          });
        });
        animate(mark.querySelector("[data-open-mask]")!, [{ opacity: 0 }, { opacity: 1 }], {
          delay: 2200, duration: 150, easing: "ease-in-out",
        });
        animate(overlay.querySelector(".brand-intro__backdrop")!, [{ opacity: 1 }, { opacity: 0 }], {
          delay: 2700, duration: 750, easing: "ease-in-out",
        });
        const flight = animate(mark, [
          { transform: "translate(0, 0) scale(1)" },
          { transform: finalTransform },
        ], { delay: 2700, duration: 1000, easing: "cubic-bezier(.65,0,.25,1)" });
        await flight.finished;
        if (!disposed) finish();
      } catch {
        if (!disposed) clearIntro();
      }
    }
    void start();

    return () => {
      disposed = true;
      if (started) clearIntro();
      events.forEach((event) => window.removeEventListener(event, finish, true));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      preference.removeEventListener("change", onPreference);
    };
  }, []);

  return (
    <div ref={overlayRef} className="brand-intro" aria-hidden="true" hidden>
      <div className="brand-intro__backdrop" />
      <div ref={markRef} className="brand-intro__mark">
        <svg viewBox="0 0 1064 992" width={1064} height={992} focusable="false">
          <defs>
            <filter id={`${maskId}-soft`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            {revealRegions.filter((region) => region.sweep).map((region) => (
              <clipPath key={region.id} id={`${maskId}-${region.id}`}>
                <path
                  d={region.outline ?? region.sweep}
                  fill={region.outline ? "black" : "none"}
                  stroke={region.outline ? undefined : "black"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </clipPath>
            ))}
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1064" height="992" style={{ maskType: "luminance" }}>
              {revealRegions.map((region) => (
                <g key={region.id} clipPath={region.sweep ? `url(#${maskId}-${region.id})` : undefined}>
                  <path
                    data-reveal={region.id}
                    d={region.sweep ?? region.outline}
                    fill={region.sweep ? "none" : "white"}
                    stroke={region.sweep ? "white" : undefined}
                    strokeWidth={region.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={region.sweep ? 1 : undefined}
                    strokeDasharray={region.sweep ? 1 : undefined}
                    strokeDashoffset={region.sweep ? 1 : undefined}
                    filter={region.sweep ? `url(#${maskId}-soft)` : undefined}
                    opacity="0"
                  />
                </g>
              ))}
              <rect data-open-mask width="1064" height="992" fill="white" opacity="0" />
            </mask>
          </defs>
          <image href={imageUrl} width="1064" height="992" mask={`url(#${maskId})`} />
        </svg>
      </div>
    </div>
  );
}

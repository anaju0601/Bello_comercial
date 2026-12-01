import { Pause, Play } from "lucide-react";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { partners } from "../../data/site";
import Container from "../ui/Container";
import Section from "../ui/Section";
import "./Partners.css";

const tileClassName =
  "flex min-h-[4.5rem] items-center justify-center rounded-xl border bg-slate-50 px-2 py-2.5 sm:min-h-24 sm:rounded-[22px] sm:px-3 sm:py-4 lg:min-h-32";

const hasPlaceholders = partners.length === 0;
const logos = hasPlaceholders ? Array.from({ length: 10 }, () => null) : partners;
const repetitions = Math.ceil(5 / Math.max(1, logos.length));
const sequence = Array.from({ length: repetitions }, () => logos).flat();
const trackStyle = {
  "--partners-duration": `${sequence.length * 5}s`,
} as CSSProperties;

const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(motionPreference);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(motionPreference).matches;
}

export default function Partners() {
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion);
  const [requestedMotion, setRequestedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const isAnimated = !reduceMotion || requestedMotion;
  const action = !isAnimated ? "Iniciar animação" : isPaused ? "Retomar animação" : "Pausar animação";

  return (
    <Section id="marcas" className="bg-white max-sm:py-12">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-(--color-primary)">
            Nossas parcerias
          </span>
          <h2 className="mt-3 text-3xl leading-tight font-bold text-balance text-slate-900 sm:text-[36px]">
            Marcas e parceiros
          </h2>
          <p className="mt-5 text-[16px] leading-8 text-slate-600">
            Conheça as marcas parceiras da Bello Comercial.
          </p>
        </div>

        {hasPlaceholders && (
          <p className="sr-only">Espaços reservados para os logotipos oficiais.</p>
        )}

        <div className="mx-auto mt-7 max-w-6xl sm:mt-10">
          <div className="partners-marquee" data-animated={isAnimated} aria-hidden={hasPlaceholders || undefined}>
            <div className="partners-marquee__track" data-paused={isPaused} style={trackStyle}>
              {[false, true].map((isCopy) => (
                <ul
                  key={String(isCopy)}
                  role="list"
                  className="partners-marquee__sequence"
                  aria-hidden={isCopy || undefined}
                  data-copy={isCopy}
                >
                  {sequence.map((partner, index) => {
                    const isRepeat = index >= logos.length;

                    return (
                      <li
                        key={index}
                        aria-hidden={isRepeat || undefined}
                        data-copy={isRepeat}
                        className={`${tileClassName} ${partner
                          ? "border-slate-200"
                          : "border-dashed border-slate-300 text-center text-sm text-slate-600"
                        }`}
                      >
                        {partner ? (
                          <img
                            src={partner.logo}
                            alt={isCopy || isRepeat ? "" : partner.name}
                            loading="lazy"
                            className="h-14 w-full max-w-32 object-contain"
                          />
                        ) : (
                          "Espaço para logotipo"
                        )}
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium text-(--color-primary) hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
              onClick={() => {
                if (!isAnimated) {
                  setRequestedMotion(true);
                  setIsPaused(false);
                  return;
                }
                setIsPaused((paused) => !paused);
              }}
            >
              {!isAnimated || isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              <span className={isAnimated ? "sr-only" : undefined}>{action}</span>
            </button>
          </div>
        </div>
      </Container>
    </Section>
  );
}

import type { CSSProperties } from "react";
import { partners } from "../../data/site";
import Container from "../ui/Container";
import Section from "../ui/Section";
import "./Partners.css";

// Keep the complete catalog inventory; only verified logo assets enter the showcase.
const logos = partners.flatMap((partner) =>
  partner.logo ? [{ ...partner, logo: partner.logo }] : [],
);
const trackStyle = { "--partners-count": logos.length } as CSSProperties;

export default function Partners() {
  return (
    <Section id="marcas" className="bg-white max-sm:py-12">
      <Container className="max-sm:px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-(--color-primary)">
            Nossas parcerias
          </span>
          <h2 className="mt-3 text-3xl leading-tight font-bold text-balance text-slate-900 sm:text-[36px]">
            Marcas e parceiros
          </h2>
          <p className="mt-5 text-[16px] leading-8 text-slate-600">
            Conheça as marcas parceiras da BELLO Comercial.
          </p>
        </div>
        <div className="mx-auto mt-7 max-w-6xl sm:mt-8">
          <div className="partners-marquee">
            <div className="partners-marquee__track" style={trackStyle}>
              {[false, true].map((isCopy) => (
                <ul
                  key={String(isCopy)}
                  role="list"
                  className="partners-marquee__sequence"
                  aria-hidden={isCopy || undefined}
                >
                  {logos.map((partner) => (
                    <li
                      key={partner.id}
                      className={`partners-marquee__tile partners-marquee__tile--${partner.shape ?? "regular"} ${partner.surface ? `partners-marquee__tile--${partner.surface}` : ""}`}
                    >
                      <img
                        src={partner.logo}
                        alt={isCopy ? "" : partner.name}
                        width={partner.width}
                        height={partner.height}
                        decoding="async"
                        className="partners-marquee__logo"
                      />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

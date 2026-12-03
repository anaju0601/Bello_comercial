import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { heroCampaigns } from "../../data/heroCampaigns";

// Brand campaign photography, separate from the catalog. Sources are documented
// in docs/hero-campaigns.md; the generated composition is not a production asset.

export default function BrandShowcase() {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => element.style.setProperty("--campaign-visibility", entry.isIntersecting ? "running" : "paused"));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <figure ref={stage} className="brand-showcase" aria-label="Vitrine de marcas BELLO">
    <div className="brand-showcase__stage" aria-hidden="true">
      {heroCampaigns.map((campaign, index) => <div key={campaign.id} data-campaign={campaign.id} className="brand-showcase__campaign" style={{ "--image-position": campaign.position, "--mobile-position": campaign.mobilePosition, animationDelay: `${index * 8 - 72}s` } as CSSProperties}>
        <img className="brand-showcase__image" src={`/images/hero-campaigns/${campaign.image}`} alt="" width={campaign.width} height={campaign.height} fetchPriority={index === 0 ? "high" : "auto"} />
        {campaign.logo && <img className={`brand-showcase__brand brand-showcase__brand--${campaign.logo}`} src={`/images/partners/${campaign.logo}.svg`} alt="" />}
      </div>)}
    </div>
    <figcaption className="sr-only">Vitrine automática de Pilsner Urquell, KitKat e Milka. Fotografias e peças publicitárias das marcas.</figcaption>
  </figure>;
}

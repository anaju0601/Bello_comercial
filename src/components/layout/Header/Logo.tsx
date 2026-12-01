import { siteHref } from "../../../utils/siteNavigation";

interface LogoProps {
  className?: string;
}

export default function Logo({ className = "" }: LogoProps) {
  return (
    <a href={siteHref("#inicio")} className={className}>
      <img
        data-brand-logo
        src="/images/bello-logo.png"
        alt="BELLO Comercial"
        width={1064}
        height={992}
        fetchPriority="high"
        className="block h-12 w-auto shrink-0 lg:h-16"
      />
    </a>
  );
}

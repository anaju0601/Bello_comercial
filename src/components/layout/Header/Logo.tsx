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
        alt="Bello Comercial"
        width={1064}
        height={992}
        fetchPriority="high"
        className="block h-16 w-auto shrink-0"
      />
    </a>
  );
}

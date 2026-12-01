import type { LucideIcon } from "lucide-react";
import { siteHref } from "../../../utils/siteNavigation";

interface FooterLinksProps {
  title: string;
  icon: LucideIcon;
  links: ReadonlyArray<{ label: string; href: string }>;
}

export default function FooterLinks({ title, icon: Icon, links }: FooterLinksProps) {
  return (
    <div className="min-w-0">
      <h2 className="flex items-center gap-2 text-sm font-semibold sm:text-base">
        <Icon size={19} strokeWidth={1.65} aria-hidden="true" className="shrink-0" />
        {title}
      </h2>
      <ul role="list" className="mt-1">
        {links.map(({ label, href }) => (
          <li key={href}>
            <a
              href={siteHref(href)}
              className="inline-flex min-h-11 items-center rounded-sm py-1 text-sm wrap-anywhere text-white/85 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-9"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

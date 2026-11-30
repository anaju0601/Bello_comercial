import { siteHref } from "../../../utils/siteNavigation";

interface FooterLinksProps {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}

export default function FooterLinks({ title, links }: FooterLinksProps) {
  return (
    <div>
      <h2 className="font-semibold text-white">{title}</h2>
      <ul role="list" className="mt-2">
        {links.map(({ label, href }) => (
          <li key={href}>
            <a
              href={siteHref(href)}
              className="inline-flex min-h-10 items-center rounded-sm text-sm wrap-anywhere text-slate-300 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

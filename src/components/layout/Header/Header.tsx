import Button from "../../ui/Button";
import Container from "../../ui/Container";

import { company, contactLink } from "../../../data/site";
import { siteHref } from "../../../utils/siteNavigation";

import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import Navigation from "./Navigation";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <Container className="flex h-(--site-header-height) items-center justify-between gap-1 sm:gap-2 max-sm:px-4">
        <Logo />

        <Navigation className="hidden items-center gap-4 lg:flex xl:gap-8" />

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Button href="/trabalhe-conosco" variant="secondary" className="min-h-11 shrink-0 text-center max-lg:px-3 max-sm:w-[4.75rem] max-sm:px-2 max-sm:py-2 max-sm:text-xs max-sm:leading-tight">Trabalhe conosco</Button>
          <Button href={siteHref(contactLink.href)} className="min-h-11 shrink-0 text-center max-lg:px-3 max-sm:w-[5.25rem] max-sm:px-2 max-sm:py-2 max-sm:text-xs max-sm:leading-tight">{company.cta}</Button>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}

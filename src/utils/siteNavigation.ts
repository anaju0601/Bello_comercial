export const catalogPath = "/catalogo";
export const careersPath = "/trabalhe-conosco";

export function isCareersPath(pathname = window.location.pathname) {
  return pathname.replace(/\/(?:index\.html)?$/, "") === careersPath;
}

export function isCatalogPath(pathname = window.location.pathname) {
  return pathname.replace(/\/(?:index\.html)?$/, "") === catalogPath;
}

// Section ids remain relative on the institutional page. In the catalog they
// must return to the homepage instead of being interpreted as catalog routes.
export function siteHref(href: string) {
  return (isCatalogPath() || isCareersPath()) && href.startsWith("#") ? `/${href}` : href;
}

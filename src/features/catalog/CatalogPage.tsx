import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Download, Search, SlidersHorizontal, X } from "lucide-react";
import Container from "../../components/ui/Container";
import Reader from "./Reader";
import QuoteContext from "./QuoteContext";
import { categories, categoryLink, edition, editorialImage, normalize, pageImage, pageRange, parseRoute, pdfUrl, readerLink, text } from "./data";
import type { Category } from "./data";
import { messages } from "./i18n";
import type { Copy, Locale } from "./i18n";
import "./catalog.css";
import "./catalog-home.css";

// Presentation order only: the catalog data and category-to-category journey stay intact.
const featuredIds = ["chocolates", "cervejas"];
const homeCategories = [
  ...featuredIds.flatMap(id => categories.filter(category => category.id === id)),
  ...categories.filter(category => !featuredIds.includes(category.id)),
];

export default function CatalogPage({ standalone = false }: { standalone?: boolean }) {
  const [hash, setHash] = useState(window.location.hash);
  const [locale, setLocale] = useState<Locale>("pt");
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("all");
  const [quoteCategory, setQuoteCategory] = useState<Category | null>(null);
  const route = parseRoute(hash);
  const t = messages[locale];
  const firstRoute = useRef(true);
  const previousRoute = useRef("");
  const routeKey = route.kind === "category" ? `category/${route.category.id}` : route.kind === "reader" ? `reader/${route.category?.id ?? "all"}` : route.kind;

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
    document.title = `${t.titleTop} · ${text(edition.label, locale)}${standalone ? ` · ${t.prototype}` : ""}`;
  }, [locale, t, standalone]);

  useEffect(() => {
    if (firstRoute.current) { firstRoute.current = false; previousRoute.current = routeKey; return; }
    if (previousRoute.current === routeKey) return;
    previousRoute.current = routeKey;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector<HTMLElement>("[data-route-title]")?.focus({ preventScroll: true });
  }, [routeKey]);

  const filtered = categories.filter(category => {
    const haystack = normalize(`${Object.values(category.name).join(" ")} ${category.keywords.join(" ")} ${category.chapters.map(chapter => Object.values(chapter.name).join(" ")).join(" ")}`);
    return (family === "all" || category.family === family) && haystack.includes(normalize(query.trim()));
  });
  const visibleCategories = homeCategories.filter(category => filtered.includes(category));

  function exploreCategories(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    document.getElementById("bc-categories")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.getElementById("bc-category-title")?.focus({ preventScroll: true });
  }

  return <div className={`bc-app ${standalone ? "is-standalone" : "is-integrated"} ${route.kind === "reader" ? "is-reading" : ""}`}>
    <a href="#bc-main" className="bc-skip" onClick={event => { event.preventDefault(); document.getElementById("bc-main")?.focus(); }}>{t.explore}</a>
    {standalone && <header className="bc-header"><Container>
      <a className="bc-brand" href="#categories" aria-label={t.titleTop}><img src="/images/bello-logo.png" alt="BELLO Comercial" width="64" height="60" /></a>
      <a href="#categories" className="bc-header-title">{t.catalogue}<span>{text(edition.label, locale)}</span></a>
      <nav aria-label={t.language} className="bc-locales">{(["pt", "en", "es"] as const).map(value => <button type="button" key={value} lang={value} aria-label={{ pt: "Português", en: "English", es: "Español" }[value]} aria-pressed={value === locale} onClick={() => setLocale(value)}>{value.toUpperCase()}</button>)}</nav>
      <a className="bc-header-site" href="/">{t.site}<ArrowUpRight size={14} aria-hidden="true" /></a>
    </Container></header>}

    <main id="bc-main" tabIndex={-1}>
      {route.kind === "home" && <>
        <Container className="bc-home"><div className="bc-breadcrumb"><span>BELLO Comercial</span><span>/</span><span>{t.catalogue}</span>{standalone && <i>{t.prototype}</i>}</div>
          <section className="bc-hero" aria-labelledby="bc-hero-title">
            <div className="bc-hero-copy"><span className="bc-eyebrow"><span />{t.titleTop} · {text(edition.label, locale)}</span><h1 id="bc-hero-title" data-route-title tabIndex={-1}>{t.title}<br /><em>{t.titleEnd}</em></h1><p>{t.heroText}</p>
              <div className="bc-hero-search" role="search" aria-label={t.searchLabel}>
                <label htmlFor="bc-search" className="bc-search-label">{t.searchLabel}</label>
                <div className="bc-search"><Search size={20} aria-hidden="true" /><input id="bc-search" type="search" value={query} placeholder={t.searchPlaceholder} onChange={event => setQuery(event.target.value)} aria-describedby="bc-search-hint" aria-controls="bc-category-grid" />{query && <button type="button" onClick={() => { setQuery(""); document.getElementById("bc-search")?.focus(); }} aria-label={t.clear}><X size={18} aria-hidden="true" /></button>}</div>
                <p id="bc-search-hint" className="bc-search-hint">{t.searchHint}</p>
              </div>
              <div className="bc-hero-actions"><a className="bc-primary" href="#categories" onClick={exploreCategories}>{t.explore}<ArrowDown size={16} aria-hidden="true" /></a><a className="bc-text-link" href={readerLink("all", 1)}>{t.fullCatalogue}<ArrowUpRight size={15} aria-hidden="true" /></a></div>
              <div className="bc-hero-facts"><div><strong>{categories.length}</strong><span>{t.categoryCount}</span></div><div><strong>{edition.pageCount}</strong><span>{t.pages} · {t.imageLanguage.toLowerCase()}</span></div></div>
            </div>
            <div className="bc-hero-art"><div className="bc-hero-backdrop" /><img className="bc-hero-page" src={editorialImage("cover")} alt={`${t.fullCatalogue}, ${text(edition.label, locale)}`} width="1000" height="707" fetchPriority="high" /><a className="bc-hero-photo" href={categoryLink("alfajores")} aria-label={`${t.viewSelection}: ${text(categories[1].name, locale)}`}><img src={editorialImage("alfajores")} alt={text(categories[1].name, locale)} width="576" height="981" fetchPriority="high" /><span><span>{t.highlight}</span><strong>{text(categories[1].name, locale)}</strong><ArrowUpRight size={20} aria-hidden="true" /></span></a><div className="bc-hero-edition"><span>{t.edition}</span><strong>{edition.id.slice(5, 7)}<span>/</span>{edition.id.slice(2, 4)}</strong><i />{t.fromCatalogue}</div></div>
          </section>

          <section id="bc-categories" className="bc-categories" aria-labelledby="bc-category-title">
            <div className="bc-section-heading"><div><span className="bc-eyebrow">{t.selection}</span><h2 id="bc-category-title" tabIndex={-1}>{t.sectionTitle}</h2></div><div className="bc-category-intro"><p>{t.sectionIntro}</p><div className="bc-edition-stamp"><BookOpen size={16} aria-hidden="true" /><span>{text(edition.label, locale)}<small>{edition.pageCount} {t.pages}</small></span></div></div></div>
            <div className="bc-filter-row"><div className="bc-filters" role="group" aria-label={t.filterGroup}>{(["all", "sweet", "chocolate", "world", "drink"] as const).map(value => <button key={value} type="button" aria-pressed={family === value} onClick={() => setFamily(value)}>{family === value && <Check size={12} aria-hidden="true" />}{t[value]}</button>)}</div><span className="bc-results" role="status">{filtered.length} / {categories.length} {t.results}</span></div>
            <div id="bc-category-grid" className={`bc-editorial-grid ${query || family !== "all" ? "is-filtered" : ""}`}>
              {visibleCategories.map(category => <CategoryCard key={category.id} category={category} locale={locale} t={t} />)}
            </div>
            {filtered.length === 0 && <div className="bc-empty" role="status"><SlidersHorizontal size={26} aria-hidden="true" /><h3>{t.noResults}</h3><button type="button" className="bc-text-link" onClick={() => { setQuery(""); setFamily("all"); }}>{t.clear}<ArrowRight size={15} /></button></div>}
          </section>
          <section className="bc-full-issue"><div className="bc-issue-visual"><img src={editorialImage("cover")} alt="" loading="lazy" width="1000" height="707" /></div><div><span className="bc-eyebrow">{t.edition} · {text(edition.label, locale)}</span><h2>{t.issueLabel}</h2><p>{t.issueText}</p><div className="bc-issue-actions"><a className="bc-primary" href={readerLink("all", 1)}>{t.readAll}<BookOpen size={17} aria-hidden="true" /></a><a className="bc-text-link" href={pdfUrl} download={edition.sourceFile}>{t.download}<Download size={16} aria-hidden="true" /></a></div><small>{t.fileInfo}</small></div></section>
        </Container>
      </>}

      {route.kind === "category" && <CategoryPage category={route.category} locale={locale} t={t} onQuote={setQuoteCategory} />}
      {route.kind === "reader" && <Reader category={route.category} page={route.page} locale={locale} t={t} onQuote={setQuoteCategory} />}
      {route.kind === "missing" && <Container><div className="bc-empty"><h1 data-route-title tabIndex={-1}>{t.notFound}</h1><a href="#categories">{t.home}</a></div></Container>}
    </main>

    {standalone && route.kind !== "reader" && <footer className="bc-footer"><Container><span>BELLO Comercial <i />{t.titleTop}</span><span>{t.footerText}</span><a href="/">{t.site}<ArrowUpRight size={12} aria-hidden="true" /></a></Container></footer>}
    {quoteCategory && <QuoteContext category={quoteCategory} locale={locale} t={t} close={() => setQuoteCategory(null)} preview={standalone} />}
  </div>;
}

function CategoryCard({ category, locale, t }: { category: Category; locale: Locale; t: Copy }) {
  return <a href={categoryLink(category.id)} className={`bc-category-card bc-card-${category.id}${featuredIds.includes(category.id) ? " bc-card-featured" : ""}`}>
    <div className="bc-card-image"><img src={editorialImage(category.id)} alt="" loading="lazy" /><span className="bc-card-number">{category.number}</span><span className="bc-card-open"><ArrowUpRight size={20} aria-hidden="true" /></span></div>
    <div className="bc-card-copy"><div><span>{t.pages} {pageRange(category)}</span><h3>{text(category.name, locale)}</h3></div><ArrowUpRight size={19} aria-hidden="true" /></div>
  </a>;
}

function CategoryPage({ category, locale, t, onQuote }: { category: Category; locale: Locale; t: Copy; onQuote: (category: Category) => void }) {
  const next = categories[(categories.indexOf(category) + 1) % categories.length];
  return <Container>
    <div className="bc-category-breadcrumb"><a href="#categories"><ArrowLeft size={15} aria-hidden="true" />{t.home}</a><span>{t.edition} · {text(edition.label, locale)}</span></div>
    <section className={`bc-category-hero bc-detail-${category.id}`}>
      <div><span className="bc-eyebrow">{category.number} / {t.categoryEyebrow}</span><h1 data-route-title tabIndex={-1}>{text(category.name, locale)}</h1><p>{text(category.intro, locale)}</p><div className="bc-category-meta"><span><BookOpen size={15} aria-hidden="true" />{t.pages} {pageRange(category)}</span><span>{category.end - category.start + 1} {t.pages}</span></div><div className="bc-category-actions"><a className="bc-primary" href={readerLink(category.id, category.start)}>{t.read}<ArrowRight size={17} aria-hidden="true" /></a><button className="bc-outline" type="button" onClick={() => onQuote(category)}>{t.quote}<ArrowUpRight size={16} aria-hidden="true" /></button></div><p className="bc-category-note">{t.editionNote}</p></div>
      <div className="bc-category-photo"><img src={editorialImage(category.id)} alt={`${text(category.name, locale)}. ${t.fromCatalogue}, ${t.page} ${category.coverPage}.`} fetchPriority="high" /><span>{t.fromCatalogue}<i />{t.page} {category.coverPage}</span></div>
    </section>
    {category.chapters.length > 0 && <section className="bc-chapters" aria-labelledby="bc-chapters-title"><h2 id="bc-chapters-title">{t.inThisSelection}</h2><div>{category.chapters.map(chapter => <a key={chapter.start} href={readerLink(category.id, chapter.start)}><span>{text(chapter.name, locale)}<small>{t.pages} {chapter.start === chapter.end ? chapter.start : `${chapter.start}–${chapter.end}`}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a>)}</div></section>}
    <section className="bc-page-previews" aria-labelledby="bc-preview-title"><div className="bc-section-heading"><div><span className="bc-eyebrow">{t.previewLabel}</span><h2 id="bc-preview-title">{t.previewTitle}</h2></div><p>{t.previewText}</p></div><div className={`bc-preview-grid ${category.previewPages.length === 1 ? "is-single" : ""}`}>{category.previewPages.map(page => <a key={page} href={readerLink(category.id, page)}><div><img src={pageImage(page)} alt={`${t.page} ${page} — ${text(category.name, locale)}`} width="1800" height="1273" loading="lazy" /><span><BookOpen size={19} aria-hidden="true" /></span></div><p>{t.page} {String(page).padStart(2, "0")}<span>{t.openPage}<ArrowUpRight size={13} aria-hidden="true" /></span></p></a>)}</div></section>
    <div className="bc-category-bottom"><div><span className="bc-eyebrow">{t.nextSelection}</span><a href={categoryLink(next.id)}>{text(next.name, locale)}<ArrowRight size={26} aria-hidden="true" /></a></div><a href="#categories" className="bc-text-link">{t.home}<ArrowUpRight size={16} aria-hidden="true" /></a></div>
  </Container>;
}

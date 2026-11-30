import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Download, ExternalLink, Grid2X2, Maximize, Minimize, Minus, Plus, RotateCcw, X } from "lucide-react";
import { categoryLink, edition, pageImage, pdfUrl, readerLink, text, thumbImage } from "./data";
import type { Category } from "./data";
import type { Copy, Locale } from "./i18n";

type Props = { category?: Category; page: number; locale: Locale; t: Copy; onQuote: (category: Category) => void };

export default function Reader({ category, page, locale, t, onQuote }: Props) {
  const [zoom, setZoom] = useState(100);
  const [showThumbs, setShowThumbs] = useState(() => window.innerWidth >= 900);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [loadedPage, setLoadedPage] = useState(0);
  const [errorPage, setErrorPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [input, setInput] = useState(String(page));
  const [stageSize, setStageSize] = useState({ width: 1000, height: 650 });
  const reader = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const thumbnails = useRef<HTMLElement>(null);
  const first = category?.start ?? 1;
  const last = category?.end ?? edition.pageCount;
  const id = category?.id ?? "all";
  const pages = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  const title = category ? text(category.name, locale) : t.fullCatalogue;
  const back = category ? categoryLink(category.id) : "#categories";
  const busy = loadedPage !== page && errorPage !== page;
  const paperWidth = Math.max(200, Math.min(stageSize.width - 32, (stageSize.height - 40) * 842.25 / 595.5)) * zoom / 100;

  useEffect(() => {
    if (!stage.current) return;
    const observer = new ResizeObserver(([entry]) => setStageSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    stage.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const active = thumbnails.current?.querySelector<HTMLElement>(`[data-page="${page}"]`);
    if (active && thumbnails.current) {
      const list = thumbnails.current;
      if (active.offsetTop < list.scrollTop || active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTo({ top: active.offsetTop - 15, behavior: "instant" });
    }
  }, [page]);

  useEffect(() => {
    const element = reader.current;
    const onChange = () => setFullscreen(document.fullscreenElement === element);
    document.addEventListener("fullscreenchange", onChange);
    return () => { document.removeEventListener("fullscreenchange", onChange); if (document.fullscreenElement === element) void document.exitFullscreen().catch(() => {}); };
  }, []);

  function navigate(next: number) {
    window.location.hash = readerLink(id, Math.max(first, Math.min(last, next)));
  }

  async function toggleFullscreen() {
    setFullscreenError(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (reader.current?.requestFullscreen) await reader.current.requestFullscreen();
      else setFullscreenError(true);
    } catch { setFullscreenError(true); }
  }

  return (
    <div ref={reader} className={`bc-reader ${showThumbs ? "has-thumbs" : ""}`} onKeyDown={event => {
      if ((event.target as HTMLElement).closest("input,select,textarea,button,a")) return;
      if (event.key === "ArrowRight" && page < last) { event.preventDefault(); navigate(page + 1); }
      if (event.key === "ArrowLeft" && page > first) { event.preventDefault(); navigate(page - 1); }
    }}>
      <div className="bc-reader-top">
        <a className="bc-reader-back" href={back}><ArrowLeft size={17} aria-hidden="true" /><span>{category ? t.backCategory : t.home}</span></a>
        <div className="bc-reader-title"><span>{t.reading}</span><h1 tabIndex={-1} data-route-title>{title}</h1></div>
        <span className="bc-reader-edition">{text(edition.label, locale)}</span>
      </div>
      <div className="bc-reader-tools">
        <div className="bc-tool-group"><button type="button" aria-expanded={showThumbs} aria-controls="bc-thumbnails" aria-label={showThumbs ? t.hideThumbs : t.showThumbs} title={showThumbs ? t.hideThumbs : t.showThumbs} onClick={() => setShowThumbs(!showThumbs)}><Grid2X2 size={17} /></button><span className="bc-tool-separator" />
          <button type="button" disabled={page === first} onClick={() => navigate(page - 1)} aria-label={t.prev} title={t.prev}><ChevronLeft size={19} /></button>
          <form className="bc-page-input" onSubmit={event => { event.preventDefault(); const value = Number(input); navigate(Number.isFinite(value) ? value : page); }}>
            <label className="bc-sr-only" htmlFor="bc-page-number">{t.pageNumber} ({first}–{last})</label>
            <input key={page} id="bc-page-number" type="number" min={first} max={last} defaultValue={page} onChange={event => setInput(event.target.value)} onFocus={() => setInput(String(page))} /><span>/ {edition.pageCount}</span>
          </form>
          <button type="button" disabled={page === last} onClick={() => navigate(page + 1)} aria-label={t.next} title={t.next}><ChevronRight size={19} /></button>
        </div>
        <div className="bc-tool-group bc-zoom-tools"><button type="button" disabled={zoom === 100} onClick={() => setZoom(Math.max(100, zoom - 25))} aria-label={t.zoomOut} title={t.zoomOut}><Minus size={17} /></button><output aria-label="Zoom">{zoom}%</output><button type="button" disabled={zoom === 300} onClick={() => setZoom(Math.min(300, zoom + 25))} aria-label={t.zoomIn} title={t.zoomIn}><Plus size={17} /></button><button type="button" onClick={() => setZoom(100)} aria-label={t.fit} title={t.fit}><RotateCcw size={15} /></button></div>
        <div className="bc-tool-group bc-document-tools"><button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? t.exitFullscreen : t.fullscreen} title={fullscreen ? t.exitFullscreen : t.fullscreen}>{fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}</button><a href={`${pdfUrl}#page=${page}`} target="_blank" rel="noreferrer" aria-label={t.original} title={t.original}><ExternalLink size={16} /></a><a href={pdfUrl} download={edition.sourceFile} aria-label={t.download} title={t.download}><Download size={17} /></a></div>
      </div>
      {fullscreenError && <p className="bc-reader-alert" role="status">{t.fullScreenUnavailable}</p>}
      <div className="bc-reader-body">
        <aside ref={thumbnails} id="bc-thumbnails" className="bc-thumbnails" aria-label={t.thumbs} hidden={!showThumbs}>
          <div className="bc-thumbs-heading"><span>{first}–{last} · {t.pages}</span><button className="bc-thumbs-close" type="button" onClick={() => setShowThumbs(false)} aria-label={t.hideThumbs}><X size={16} /></button></div>
          {pages.map(value => <a data-page={value} key={value} href={readerLink(id, value)} aria-label={`${t.openPage} ${value}`} aria-current={value === page ? "page" : undefined} onClick={() => { if (window.innerWidth < 900) { setShowThumbs(false); stage.current?.focus({ preventScroll: true }); } }}><img src={thumbImage(value)} alt="" loading="lazy" width="256" height="181" /><span>{String(value).padStart(2, "0")}</span></a>)}
        </aside>
        <div ref={stage} className="bc-page-stage" tabIndex={0} aria-label={`${t.currentPage}: ${page}. ${t.readerHint}`} aria-busy={busy}>
          {busy && <div className="bc-reader-loading" role="status"><span />{t.loading}</div>}
          {errorPage === page && <div className="bc-page-error" role="alert"><p>{t.pageError}</p><button type="button" onClick={() => { setErrorPage(0); setRetry(retry + 1); }}>{t.retry}</button><a href={`${pdfUrl}#page=${page}`} target="_blank" rel="noreferrer">{t.original}</a></div>}
          <div className="bc-page-paper" style={{ width: `${paperWidth}px` }}>
            <img key={`${page}-${retry}`} src={`${pageImage(page)}${retry ? `?retry=${retry}` : ""}`} width="1800" height="1273" alt={`${t.page} ${page} — ${title}. ${t.imageLanguage}.`} onLoad={() => setLoadedPage(page)} onError={() => setErrorPage(page)} hidden={errorPage === page} draggable={false} />
          </div>
        </div>
      </div>
      <div className="bc-reader-bottom">
        <div><strong>{t.page} {page}</strong><span>{category ? `${t.selectedPages}: ${first}–${last}` : `${edition.pageCount} ${t.pages}`}</span></div>
        <div className="bc-bottom-nav"><button type="button" disabled={page === first} onClick={() => navigate(page - 1)} aria-label={t.prev}><ArrowLeft size={17} /></button><span>{page - first + 1} {t.of} {pages.length}</span><button type="button" disabled={page === last} onClick={() => navigate(page + 1)} aria-label={t.next}><ArrowRight size={17} /></button></div>
        {category && <button type="button" className="bc-reader-quote" onClick={() => onQuote(category)}>{t.quote}<ArrowRight size={14} aria-hidden="true" /></button>}
      </div>
      <div className="bc-reader-note"><span>{page === last && category ? `${t.endCategory}. ` : ""}{category ? t.rangeNote : t.readerImageNote}</span><span>{t.imageLanguage}</span></div>
      <p className="bc-sr-only" role="status">{loadedPage === page ? `${t.page} ${page}. ${title}` : ""}</p>
    </div>
  );
}

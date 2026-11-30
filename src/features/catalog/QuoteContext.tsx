import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy as CopyIcon, X } from "lucide-react";
import type { Category } from "./data";
import { edition, editorialImage, pageRange, text } from "./data";
import type { Copy, Locale } from "./i18n";

export default function QuoteContext({ category, locale, t, close, preview = false }: { category: Category; locale: Locale; t: Copy; close: () => void; preview?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const context = `${t.quoteContext} ${text(category.name, locale)} ${t.quoteEdition} ${text(edition.label, locale)} (${t.quotePages} ${pageRange(category)}).`;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element?.showModal();
    return () => { element?.close(); document.body.style.overflow = bodyOverflow; previous?.focus({ preventScroll: true }); };
  }, []);

  async function copy() {
    try { await navigator.clipboard.writeText(context); setStatus("copied"); }
    catch { setStatus("error"); }
  }

  return <dialog ref={dialog} className="bc-quote-dialog" aria-labelledby="bc-quote-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => {
    if (event.target === event.currentTarget) { const box = event.currentTarget.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close(); }
  }}>
    <button type="button" className="bc-dialog-close" onClick={close} aria-label={t.close}><X size={21} /></button>
    <span className="bc-eyebrow">{t.quote}</span><h2 id="bc-quote-title">{t.quoteTitle}</h2><p>{t.quoteText}</p>
    <div className="bc-quote-selection"><img src={editorialImage(category.id)} alt="" /><div><span>{t.interest}</span><strong>{text(category.name, locale)}</strong><small>{t.pages} {pageRange(category)}</small></div></div>
    <label className="bc-sr-only" htmlFor="bc-quote-context">{t.quoteDialog}</label><textarea id="bc-quote-context" value={context} readOnly rows={3} />
    <button type="button" className="bc-copy" onClick={() => void copy()}>{status === "copied" ? <Check size={15} /> : <CopyIcon size={15} />}{status === "copied" ? t.copied : t.copy}</button>
    <p className="bc-quote-pending">{preview ? t.quotePending : t.quoteHandoff}</p><p role="status" className="bc-copy-status">{status === "error" ? t.copyError : status === "copied" ? t.copied : ""}</p>
    <a className="bc-primary" href={`/?catalog-category=${encodeURIComponent(category.id)}&catalog-edition=${edition.id}#contato`}>{t.contact}<ArrowRight size={17} aria-hidden="true" /></a>
  </dialog>;
}

import config from "./catalog.config.json";
import type { Locale } from "./i18n";

export const categories = config.categories;
export type Category = typeof categories[number];
export const edition = config.edition;
export const base = `/catalog/${edition.id}/`;
export const pdfUrl = `${base}source/${edition.sourceFile}`;
export const pageImage = (page: number) => `${base}assets/pages/${String(page).padStart(3, "0")}.webp`;
export const thumbImage = (page: number) => `${base}assets/thumbs/${String(page).padStart(3, "0")}.webp`;
export const editorialImage = (id: string) => `${base}assets/editorial/${id}.webp`;
export const text = (value: { pt: string; en: string; es: string }, locale: Locale) => value[locale];
export const categoryLink = (id: string) => `#category/${id}`;
export const readerLink = (id: string, page: number) => `#read/${id}/${page}`;
export const pageRange = (category: Category) => `${category.start}–${category.end}`;
export const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export type Route = { kind: "home" } | { kind: "category"; category: Category } | { kind: "reader"; category?: Category; page: number } | { kind: "missing" };
export function parseRoute(hash: string): Route {
  const [kind, id, page] = hash.replace(/^#/, "").split("/");
  if (!kind || kind === "categories") return { kind: "home" };
  const category = categories.find(item => item.id === id);
  if (kind === "category" && category) return { kind: "category", category };
  if (kind === "read" && (category || id === "all")) {
    const parsed = Number(page);
    return { kind: "reader", category, page: Number.isFinite(parsed) ? Math.max(category?.start ?? 1, Math.min(category?.end ?? edition.pageCount, Math.trunc(parsed))) : category?.start ?? 1 };
  }
  return { kind: "missing" };
}

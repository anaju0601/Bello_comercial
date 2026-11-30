import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/styles/globals.css";

// Independent development entry. No imports from the public application's graph.
if (import.meta.env.DEV) {
  const { default: CatalogPreview } = await import("./CatalogPreview");
  createRoot(document.getElementById("root")!).render(<StrictMode><CatalogPreview standalone /></StrictMode>);
}

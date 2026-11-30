import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/styles/globals.css";

// A separate Vite development entry. Neither this page nor its demonstration
// data is imported by the public application or included in its build.
if (import.meta.env.DEV) {
  const { default: RegionsPreview } = await import("./RegionsPreview");
  createRoot(document.getElementById("root")!).render(
    <StrictMode><RegionsPreview /></StrictMode>,
  );
}

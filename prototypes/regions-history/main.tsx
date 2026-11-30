import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/styles/globals.css";

// Independent development entry, absent from the public application's graph.
if (import.meta.env.DEV) {
  const { default: HistoricalRegions } = await import("./HistoricalRegions");
  createRoot(document.getElementById("root")!).render(
    <StrictMode><HistoricalRegions /></StrictMode>,
  );
}

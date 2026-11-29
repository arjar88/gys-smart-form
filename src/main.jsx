import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import { shouldHydratePrerender } from "./routing.js";
import "./index.css";

const rootEl = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
const prerenderPath = document
  .querySelector('meta[name="gys-prerender-path"]')
  ?.getAttribute("content");

if (shouldHydratePrerender(prerenderPath, window.location.pathname, window.location.hash)) {
  hydrateRoot(rootEl, app);
} else {
  if (rootEl.childNodes.length > 0) rootEl.replaceChildren();
  createRoot(rootEl).render(app);
}

import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export function render(pathname) {
  globalThis.__GYS_PRERENDER_PATH__ = pathname;
  try {
    return renderToString(
      <StrictMode>
        <App />
      </StrictMode>
    );
  } finally {
    delete globalThis.__GYS_PRERENDER_PATH__;
  }
}

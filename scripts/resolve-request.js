import path from "node:path";

// Mirrors vercel.json for `vite preview`. Filesystem wins for `/` and for
// any path that already has an extension (assets, robots.txt, sitemap.xml).
export function matchesSource(source, pathname) {
  if (source === pathname) return true;
  if (!source.includes("(")) return false;
  return new RegExp(`^${source}$`).test(pathname);
}

export function resolveRequest(pathname, config) {
  for (const redirect of config.redirects ?? []) {
    if (matchesSource(redirect.source, pathname)) {
      return {
        type: "redirect",
        status: redirect.permanent ? 308 : 307,
        location: redirect.destination,
      };
    }
  }

  if (pathname === "/" || path.posix.extname(pathname)) {
    return { type: "static" };
  }

  for (const rewrite of config.rewrites ?? []) {
    if (matchesSource(rewrite.source, pathname)) {
      return { type: "rewrite", destination: rewrite.destination };
    }
  }

  return { type: "static" };
}

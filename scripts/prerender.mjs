import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";
import {
  BUSINESS_JSON_LD,
  PUBLIC_ROUTES,
  canonicalUrl,
  robotsTxt,
  sitemapXml,
} from "./site-seo.js";

const root = process.cwd();
const dist = path.join(root, "dist");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function inject(template, route, body) {
  const rootTag = /<div id="root">\s*<\/div>/;
  if (!rootTag.test(template)) {
    throw new Error('Built index.html is missing <div id="root"></div>.');
  }
  if (!/<title>[\s\S]*?<\/title>/.test(template)) {
    throw new Error("Built index.html is missing <title>.");
  }
  if (!/<meta\s+name="description"[\s\S]*?\/>/.test(template)) {
    throw new Error('Built index.html is missing <meta name="description">.');
  }

  const jsonLdBlocks = [BUSINESS_JSON_LD, ...(route.jsonLd ?? [])];
  const jsonScripts = jsonLdBlocks
    .map(
      (block) =>
        `<script type="application/ld+json">${JSON.stringify(block).replaceAll("<", "\\u003c")}</script>`
    )
    .join("\n    ");
  const canonical = canonicalUrl(route.path);
  const headExtras = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`,
    `<meta name="gys-prerender-path" content="${escapeHtml(route.path)}" />`,
    jsonScripts,
  ].join("\n    ");

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace("</head>", `    ${headExtras}\n  </head>`)
    .replace(rootTag, `<div id="root">${body}</div>`);
}

function assertPage(route, html) {
  const problems = [];
  if (!html.includes(route.marker)) {
    problems.push(`missing marker: ${route.marker}`);
  }
  if (!html.includes(`<title>${escapeHtml(route.title)}</title>`)) {
    problems.push("title was not applied");
  }
  if (!html.includes(`content="${escapeHtml(route.description)}"`)) {
    problems.push("description was not applied");
  }
  if (!html.includes(`rel="canonical" href="${canonicalUrl(route.path)}"`)) {
    problems.push("canonical was not applied");
  }
  if (!html.includes(`name="gys-prerender-path" content="${route.path}"`)) {
    problems.push("prerender path marker was not applied");
  }
  if (!html.includes('"@type":["FinancialService","LocalBusiness"]')) {
    problems.push("JSON-LD type was not applied");
  }
  const rootHtml = html.split('<div id="root">')[1] ?? "";
  for (const block of route.jsonLd ?? []) {
    const type = JSON.stringify(block["@type"]);
    if (!html.includes(`"@type":${type}`)) {
      problems.push(`missing JSON-LD type ${type}`);
    }
    if (block["@type"] === "FAQPage") {
      const question = block.mainEntity?.[0]?.name;
      if (!question || !rootHtml.includes(question)) {
        problems.push("FAQ question missing from the page body");
      }
    }
  }
  if (html.includes('content="noindex"')) {
    problems.push("public page was marked noindex");
  }
  for (const other of PUBLIC_ROUTES) {
    if (other.path !== route.path && html.includes(other.marker)) {
      problems.push(`contains marker from ${other.path}`);
    }
  }
  if (problems.length > 0) {
    throw new Error(`${route.path} prerender failed: ${problems.join("; ")}`);
  }
}

process.env.NODE_ENV = "production";

const templatePath = path.join(dist, "index.html");
const template = fs.readFileSync(templatePath, "utf8");

const spaHtml = template.replace(
  "</head>",
  '    <meta name="robots" content="noindex" />\n  </head>'
);
if (!spaHtml.includes('content="noindex"')) {
  throw new Error("Failed to mark the form-flow shell as noindex.");
}
if (spaHtml.includes("Access the Mortgage Needed to Fund Your Business Growth")) {
  throw new Error("SPA shell should not contain prerendered homepage text.");
}
fs.writeFileSync(path.join(dist, "spa.html"), spaHtml);

const vite = await createServer({
  root,
  mode: "production",
  appType: "custom",
  logLevel: "warn",
  server: { middlewareMode: true },
});

try {
  const { render } = await vite.ssrLoadModule("/src/entry-server.jsx");
  for (const route of PUBLIC_ROUTES) {
    const body = await render(route.path);
    if (!body || !body.trim()) {
      throw new Error(`${route.path} rendered an empty document.`);
    }
    const html = inject(template, route, body);
    assertPage(route, html);
    fs.writeFileSync(path.join(dist, route.file), html);
    console.log(
      `${route.path} -> dist/${route.file} (${Buffer.byteLength(html)} bytes, shell was ${Buffer.byteLength(template)} bytes)`
    );
  }
} finally {
  await vite.close();
}

fs.writeFileSync(path.join(dist, "robots.txt"), robotsTxt());
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemapXml());
console.log("wrote dist/robots.txt and dist/sitemap.xml");

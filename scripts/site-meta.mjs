#!/usr/bin/env node
/**
 * After the build: puts each published page's title, description and share tags into the
 * static HTML, so link previews and search engines see them without running the app.
 * dist/index.html gets the `home` page's tags; every other published page gets
 * dist/<slug>.html (served by `cleanUrls`). With an empty snapshot nothing changes.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const snapshot = JSON.parse(fs.readFileSync(path.join(root, "src/site/snapshot.json"), "utf8"));
const siteUrl = (process.env.SITE_URL || "https://www.learningopts.com").replace(/\/+$/, "");

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function absoluteImage(image) {
  if (!image) return "";
  let src = "";
  if (image.mediaId) src = `/cms-api/media/${encodeURIComponent(image.mediaId)}`;
  else if (typeof image.src === "string") src = image.src.trim();
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  return src.startsWith("/") && !src.startsWith("//") ? siteUrl + src : "";
}

function tagsFor(page) {
  const seo = page.seo || {};
  const title = (seo.title || "").trim();
  const description = (seo.description || "").trim();
  const image = absoluteImage(seo.image);
  const tags = [];
  if (description) tags.push(`<meta name="description" content="${esc(description)}" />`);
  if (title) tags.push(`<meta property="og:title" content="${esc(title)}" />`);
  if (description) tags.push(`<meta property="og:description" content="${esc(description)}" />`);
  if (image) tags.push(`<meta property="og:image" content="${esc(image)}" />`);
  if (title || description || image) tags.push(`<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`);
  return { title, tags };
}

function apply(html, { title, tags }) {
  let out = html;
  if (title) out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  if (tags.length) out = out.replace("</head>", `    ${tags.join("\n    ")}\n  </head>`);
  return out;
}

const pages = Array.isArray(snapshot.pages) ? snapshot.pages : [];
if (pages.length === 0) {
  console.log("site-meta: empty snapshot, nothing to change.");
  process.exit(0);
}

const indexPath = path.join(dist, "index.html");
const base = fs.readFileSync(indexPath, "utf8");
for (const page of pages) {
  if (typeof page.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page.slug)) continue;
  const html = apply(base, tagsFor(page));
  if (page.slug === "home") fs.writeFileSync(indexPath, html);
  else fs.writeFileSync(path.join(dist, `${page.slug}.html`), html);
}
console.log(`site-meta: wrote tags for ${pages.length} page(s).`);

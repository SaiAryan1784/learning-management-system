#!/usr/bin/env node
/**
 * Build-time snapshot of the published website content.
 *
 * Fetches the CMS API's public content for the site and writes src/site/snapshot.json, so
 * the first paint of a deployed build already shows what was published. It only overwrites
 * the file on a 200 with a `pages` array. Any failure prints a warning and exits 0: a build
 * never fails because the API is down.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(root, "src/site/snapshot.json");
const url = process.env.CMS_SNAPSHOT_URL || "https://pos-api.learningopts.com/api/cms/public/learning-opts/content";

try {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { Accept: "application/json" } });
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data || !Array.isArray(data.pages)) throw new Error("response has no pages array");
  fs.writeFileSync(target, JSON.stringify(data, null, 2) + "\n");
  console.log(`site-snapshot: wrote ${data.pages.length} page(s) from ${url}`);
} catch (err) {
  console.warn(`site-snapshot: warning, could not fetch ${url} (${err.message}); keeping the existing snapshot.`);
}

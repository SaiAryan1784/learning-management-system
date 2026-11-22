#!/usr/bin/env node
/**
 * Writes public/cms-schema.json from the site's schema (src/site/schema.js, pure data).
 * The dashboard fetches it cross-origin to learn the block library and today's content.
 * The file is generated, so it is git-ignored.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { SITE_SCHEMA } = await import(path.join(root, "src/site/schema.js"));

const out = path.join(root, "public/cms-schema.json");
fs.writeFileSync(out, JSON.stringify(SITE_SCHEMA));
console.log(`site-schema: wrote ${path.relative(root, out)} (${SITE_SCHEMA.blocks.length} blocks, ${SITE_SCHEMA.defaultContent.pages.length} pages)`);

const isPage = (p) => p && typeof p === "object" && typeof p.slug === "string" && p.slug !== "";
const isBlock = (b) => b && typeof b === "object" && typeof b.type === "string";

/**
 * Decides what the site shows, from its built-in content and what the CMS published.
 *
 *  - Nothing published (or an empty site): the built-in pages, all of them. They are the
 *    fallback for an EMPTY site only.
 *  - Anything published: exactly the published pages, plus a home page (the built-in one
 *    if none was published, placed first). An address that is not among them is gone,
 *    which is how deleting a page in the dashboard takes effect.
 *  - Site-wide settings (header, footer): the published block of each type the site has;
 *    any type missing from what was published comes from the built-ins, in their order.
 *
 * Pure: it returns new arrays and never changes its arguments.
 */
export function resolveContent(defaults, published) {
  const publishedPages = Array.isArray(published?.pages) ? published.pages.filter(isPage) : [];
  const publishedGlobals = Array.isArray(published?.globals) ? published.globals.filter(isBlock) : [];

  const globals = defaults.globals.map((g) => publishedGlobals.find((p) => p.type === g.type) ?? g);

  if (publishedPages.length === 0) {
    return { globals, pages: defaults.pages };
  }

  const home = defaults.pages.find((p) => p.slug === "home");
  const pages = publishedPages.some((p) => p.slug === "home") || !home ? publishedPages : [home, ...publishedPages];
  return { globals, pages };
}

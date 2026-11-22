/**
 * The only way a link from CMS content reaches the page.
 *
 * Allowed: `/path` (but not `//host`), `#anchor`, http://, https://, mailto: and tel:.
 * Anything else (javascript:, data:, a bare word, an empty string) becomes `#`.
 * The input is trimmed and the scheme is compared case-insensitively.
 */
export function safeHref(href) {
  if (typeof href !== "string") return "#";
  const value = href.trim();
  if (!value) return "#";
  // Browsers drop tabs and newlines inside a URL and read `\` as `/`, so either can
  // turn `/\evil.test` or `/<tab>/evil.test` into `//evil.test`. Refuse them outright.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return "#";
  if (value.startsWith("//")) return "#";
  if (value.startsWith("/") || value.startsWith("#")) return value;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
  return "#";
}

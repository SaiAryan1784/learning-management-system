import { safeHref } from "./safeHref";

/**
 * The address to load an image from. A picture uploaded in the dashboard has a
 * `mediaId` and is served through the same-origin `/cms-api` path; one that ships with
 * the site has a `src`. A `src` is only used if it is a site path or an http(s) address.
 */
export function imageUrl(image) {
  if (!image || typeof image !== "object") return "";
  if (typeof image.mediaId === "string" && image.mediaId) return `/cms-api/media/${encodeURIComponent(image.mediaId)}`;
  if (typeof image.src !== "string" || !image.src) return "";
  const safe = safeHref(image.src);
  return /^(\/|https?:)/i.test(safe) ? safe : "";
}

/** `width`, `height` and `loading` for an <img>, when the image value carries dimensions. */
export function imageSizeProps(image) {
  if (image && Number.isFinite(image.width) && Number.isFinite(image.height)) {
    return { width: image.width, height: image.height, loading: "lazy" };
  }
  return {};
}

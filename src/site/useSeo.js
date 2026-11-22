import { useEffect } from "react";
import { imageUrl } from "./imageUrl";

/** Sets one <meta> tag and returns a function that puts it back as it was. */
function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  const created = !el;
  const previous = el ? el.getAttribute("content") : null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
  return () => {
    if (created) el.remove();
    else if (previous === null) el.removeAttribute("content");
    else el.setAttribute("content", previous);
  };
}

/**
 * Sets the document title and the description and share tags for a page.
 * With an empty `seo.title` the title is left as it is (`fallbackTitle`, if given, is used
 * instead); the previous values come back when the page is left.
 */
export default function useSeo(seo, fallbackTitle) {
  const title = (seo?.title || "").trim() || fallbackTitle || "";
  const description = (seo?.description || "").trim();
  const image = seo?.image ?? null;
  const imageKey = image ? `${image.mediaId || ""}|${image.src || ""}` : "";

  useEffect(() => {
    const undo = [];
    if (title) {
      const before = document.title;
      document.title = title;
      undo.push(() => {
        document.title = before;
      });
      undo.push(setMeta("property", "og:title", title));
    }
    if (description) {
      undo.push(setMeta("name", "description", description));
      undo.push(setMeta("property", "og:description", description));
    }
    const url = imageUrl(image);
    if (url) undo.push(setMeta("property", "og:image", new URL(url, window.location.origin).href));
    if (title || description || url) undo.push(setMeta("name", "twitter:card", url ? "summary_large_image" : "summary"));
    return () => undo.reverse().forEach((fn) => fn());
    // `image` is represented by imageKey so a new object with the same picture does not re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, imageKey]);
}

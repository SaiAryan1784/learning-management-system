import { HashLink } from "react-router-hash-link";
import { safeHref } from "../safeHref";

/**
 * Every link rendered from CMS content goes through here, and so through `safeHref`.
 * Addresses on this site (`/…`, `#…`) are router links that can scroll to a section;
 * anything else is a plain anchor.
 *
 * `toThisPage` reproduces a quirk of the original footers: their logo and social
 * links were written `<Link href="">`, which the router turns into a link to the page
 * you are already on, with `href` as the first attribute. The markup is kept as it was.
 */
export default function SiteLink({ href, smooth, toThisPage, children, ...rest }) {
  if (toThisPage) {
    return (
      <HashLink to="#" {...{ href: "" }} {...rest}>
        {children}
      </HashLink>
    );
  }
  const safe = safeHref(href);
  if (safe.startsWith("/") || safe.startsWith("#")) {
    return (
      <HashLink to={safe} smooth={smooth || undefined} {...rest}>
        {children}
      </HashLink>
    );
  }
  return (
    <a href={safe} {...rest}>
      {children}
    </a>
  );
}

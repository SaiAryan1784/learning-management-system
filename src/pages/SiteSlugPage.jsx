import { Navigate, useParams } from "react-router-dom";
import SitePage from "../site/SitePage";
import usePublishedContent from "../site/usePublishedContent";
import useSeo from "../site/useSeo";

/**
 * A public page of the website, from the CMS content (or the built-in content).
 * `slug` is given for the home page ("/"); every other page reads it from the address.
 * An address with no page goes back to the home page.
 */
export default function SiteSlugPage({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug ?? params.slug;
  const content = usePublishedContent();
  const page = content.pages.find((p) => p.slug === slug);

  useSeo(page?.seo);

  if (!page) return <Navigate to="/" replace />;
  return <SitePage globals={content.globals} page={page} />;
}

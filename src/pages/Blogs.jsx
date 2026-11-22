import SitePage from "../site/SitePage";
import { SITE_SCHEMA } from "../site/schema";

const { globals, pages } = SITE_SCHEMA.defaultContent;
const page = pages.find((p) => p.slug === "blogs");

/** The built-in "blogs" page. App.jsx switches to published content in the next task. */
export default function Blogs() {
  return <SitePage globals={globals} page={page} />;
}

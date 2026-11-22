import SitePage from "../site/SitePage";
import { SITE_SCHEMA } from "../site/schema";

const { globals, pages } = SITE_SCHEMA.defaultContent;
const page = pages.find((p) => p.slug === "resources");

/** The built-in "resources" page. App.jsx switches to published content in the next task. */
export default function Resources() {
  return <SitePage globals={globals} page={page} />;
}

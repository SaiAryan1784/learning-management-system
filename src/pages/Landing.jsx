import SitePage from "../site/SitePage";
import { SITE_SCHEMA } from "../site/schema";

const { globals, pages } = SITE_SCHEMA.defaultContent;
const page = pages.find((p) => p.slug === "home");

/** The built-in "home" page. App.jsx switches to published content in the next task. */
export default function Landing() {
  return <SitePage globals={globals} page={page} />;
}

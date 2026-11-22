import SitePage from "../site/SitePage";
import { SITE_SCHEMA } from "../site/schema";

const { globals, pages } = SITE_SCHEMA.defaultContent;
const page = pages.find((p) => p.slug === "about-us");

/** The built-in "about-us" page. App.jsx switches to published content in the next task. */
export default function AboutUs() {
  return <SitePage globals={globals} page={page} />;
}

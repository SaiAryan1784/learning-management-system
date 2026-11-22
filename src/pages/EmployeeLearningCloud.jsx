import SitePage from "../site/SitePage";
import { SITE_SCHEMA } from "../site/schema";

const { globals, pages } = SITE_SCHEMA.defaultContent;
const page = pages.find((p) => p.slug === "employee-learning-cloud");

/** The built-in "employee-learning-cloud" page. App.jsx switches to published content in the next task. */
export default function EmployeeLearningCloud() {
  return <SitePage globals={globals} page={page} />;
}

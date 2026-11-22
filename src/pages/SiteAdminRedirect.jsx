import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { dashboardOrigins } from "../site/dashboardOrigins";

/**
 * /admin: the website's own admin address. It forwards to this site's sign-in and pages in
 * the shared dashboard (the first trusted origin). It is separate from the LMS dashboard at
 * /dashboard. With no dashboard configured it goes to the home page.
 */
export default function SiteAdminRedirect() {
  const [dashboard] = dashboardOrigins();
  useEffect(() => {
    if (dashboard) window.location.replace(`${dashboard}/cms/learning-opts/pages`);
  }, [dashboard]);
  return dashboard ? null : <Navigate to="/" replace />;
}

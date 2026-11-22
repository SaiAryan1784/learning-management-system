import { useEffect, useState } from "react";
import SitePage from "../site/SitePage";
import { dashboardOrigins } from "../site/dashboardOrigins";

const isRender = (d) =>
  d && typeof d === "object" && d.source === "cms-dashboard" && d.type === "render" &&
  d.page && typeof d.page === "object" && Array.isArray(d.page.blocks) && Array.isArray(d.globals);

/**
 * /cms-preview: renders whatever the dashboard sends, so an editor sees a page as the
 * visitor will. Shows nothing until a `render` message arrives, and ignores messages from
 * any origin that is not in VITE_CMS_DASHBOARD_ORIGINS.
 */
export default function SitePreviewPage() {
  const [state, setState] = useState(null);
  const origins = dashboardOrigins();
  const allowed = origins.join(",");

  useEffect(() => {
    const onMessage = (event) => {
      if (!origins.includes(event.origin)) return;
      if (!isRender(event.data)) return;
      const { globals, page, selectedBlockId } = event.data;
      setState({ globals, page, selectedBlockId: selectedBlockId ?? null });
    };
    window.addEventListener("message", onMessage);
    // Tell the dashboard we are ready, but only the origins we trust.
    if (window.parent && window.parent !== window) {
      for (const origin of origins) window.parent.postMessage({ source: "cms-preview", type: "ready" }, origin);
    }
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);

  // Links and buttons do nothing in a preview.
  useEffect(() => {
    const cancel = (e) => {
      if (e.target instanceof Element && e.target.closest("a, button")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const cancelSubmit = (e) => e.preventDefault();
    document.addEventListener("click", cancel, true);
    document.addEventListener("submit", cancelSubmit, true);
    return () => {
      document.removeEventListener("click", cancel, true);
      document.removeEventListener("submit", cancelSubmit, true);
    };
  }, []);

  // Bring the section being edited into view.
  const selected = state?.selectedBlockId ?? null;
  useEffect(() => {
    if (!selected) return;
    const wrapper = Array.from(document.querySelectorAll("[data-cms-block]")).find((el) => el.getAttribute("data-cms-block") === selected);
    const target = wrapper?.firstElementChild;
    if (target && typeof target.scrollIntoView === "function") target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selected]);

  if (!state) return null;
  return <SitePage preview globals={state.globals} page={state.page} selectedBlockId={state.selectedBlockId} />;
}

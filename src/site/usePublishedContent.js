import { useEffect, useMemo, useState } from "react";
import snapshot from "./snapshot.json";
import { SITE_SCHEMA } from "./schema";
import { resolveContent } from "./resolveContent";

const SITE = "learning-opts";

// One request per page load, shared by every page the visitor opens afterwards.
let latest = null; // the newest published content received from the API
let request = null;

function fetchPublished() {
  if (!request) {
    request = fetch(`/cms-api/public/${SITE}/content`, { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.pages)) latest = data;
        return latest;
      })
      .catch(() => null); // an unreachable API is not an error the visitor should see
  }
  return request;
}

/**
 * The content to show: the built-in content, completed by what was published.
 * It starts from the build-time snapshot, so the first paint is already right, and
 * is replaced once by the live API's answer if that differs. A failed request is ignored.
 */
export default function usePublishedContent() {
  const [published, setPublished] = useState(latest ?? snapshot);

  useEffect(() => {
    let cancelled = false;
    fetchPublished().then((data) => {
      if (cancelled || !data) return;
      setPublished((current) => (data.publishedAt !== current?.publishedAt ? data : current));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return useMemo(() => resolveContent(SITE_SCHEMA.defaultContent, published), [published]);
}

/**
 * The dashboard origins this site trusts, from VITE_CMS_DASHBOARD_ORIGINS
 * (comma-separated, e.g. "https://pheno3.com,http://localhost:5173").
 * Unset or empty means none: the preview ignores every message and /admin goes home.
 */
export function parseOrigins(value) {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export const dashboardOrigins = () => parseOrigins(import.meta.env?.VITE_CMS_DASHBOARD_ORIGINS);

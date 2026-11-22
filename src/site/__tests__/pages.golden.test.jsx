import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it } from "vitest";
import { AuthProvider } from "../../auth/AuthContext";
import SiteSlugPage from "../../pages/SiteSlugPage";

// The golden files in ./golden were captured from the seven page components as they were
// BEFORE the CMS refactor. They must never be regenerated (no `vitest -u`). From L2 on the
// pages are rendered the way the app renders them: `/` and `/:slug` through SiteSlugPage.
const PAGES = [
  ["home", "/"],
  ["about-us", "/about-us"],
  ["blogs", "/blogs"],
  ["help-center", "/help-center"],
  ["resources", "/resources"],
  ["contact-us", "/contact-us"],
  ["employee-learning-cloud", "/employee-learning-cloud"],
];

it.each(PAGES)("renders %s exactly as before the CMS", async (slug, path) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<SiteSlugPage slug="home" />} />
          <Route path="/:slug" element={<SiteSlugPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
  await expect(html).toMatchFileSnapshot(`./golden/${slug}.html`);
});

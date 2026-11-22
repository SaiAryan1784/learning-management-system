import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { act } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// What the site shows is decided by usePublishedContent; the tests choose its answer.
const state = vi.hoisted(() => ({ published: null, user: null }));
vi.mock("../usePublishedContent", async () => {
  const { resolveContent } = await import("../resolveContent");
  const { SITE_SCHEMA } = await import("../schema");
  return { default: () => resolveContent(SITE_SCHEMA.defaultContent, state.published) };
});
vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => ({ user: state.user, logout: () => {} }),
}));

import SiteSlugPage from "../../pages/SiteSlugPage";
import SitePage from "../SitePage";
import { SITE_SCHEMA } from "../schema";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function Where() {
  const { pathname } = useLocation();
  return <span data-testid="where">{pathname}</span>;
}

function mount(path) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Where />
        <Routes>
          <Route path="/" element={<SiteSlugPage slug="home" />} />
          <Route path="/:slug" element={<SiteSlugPage />} />
        </Routes>
      </MemoryRouter>,
    );
  });
  return { el, unmount: () => act(() => root.unmount()) };
}

const seo = { title: "", description: "", image: null };
const aboutOnly = {
  publishedAt: "2026-11-22T00:00:00Z",
  globals: null,
  pages: [{ slug: "about-us", title: "About", seo, blocks: [{ id: "t", type: "pageTitle", hidden: false, props: { title: "About, edited", homeLink: { label: "Home", href: "/" }, current: "About Us" } }] }],
};

describe("addresses", () => {
  beforeEach(() => {
    state.published = null;
    state.user = null;
  });
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("shows a built-in page at its address", () => {
    const { el, unmount } = mount("/about-us");
    expect(el.querySelector("h1").textContent).toBe("About Learning Opts");
    expect(el.querySelector('[data-testid="where"]').textContent).toBe("/about-us");
    unmount();
  });

  it("sends an address with no page to the home page", () => {
    const { el, unmount } = mount("/no-such-page");
    expect(el.querySelector('[data-testid="where"]').textContent).toBe("/");
    expect(el.querySelector("#hero")).not.toBeNull();
    unmount();
  });

  it("once the site has published content, a page an editor deleted is gone, not stale", () => {
    state.published = aboutOnly;
    const gone = mount("/blogs");
    expect(gone.el.querySelector('[data-testid="where"]').textContent).toBe("/");
    gone.unmount();
    const kept = mount("/about-us");
    expect(kept.el.querySelector("h1").textContent).toBe("About, edited");
    kept.unmount();
  });

  it("an extra published page appears at its own address", () => {
    state.published = {
      ...aboutOnly,
      pages: [...aboutOnly.pages, { slug: "partners", title: "Partners", seo, blocks: [{ id: "f", type: "faq", hidden: false, props: {} }] }],
    };
    const { el, unmount } = mount("/partners");
    expect(el.querySelector('[data-testid="where"]').textContent).toBe("/partners");
    expect(el.querySelector("#faq")).not.toBeNull();
    expect(el.querySelector("header.main-hdr")).not.toBeNull();
    expect(el.querySelector("footer#footer")).not.toBeNull();
    unmount();
  });
});

describe("the header when someone is signed in", () => {
  const render = (slug) =>
    renderToStaticMarkup(
      <MemoryRouter>
        <SitePage globals={SITE_SCHEMA.defaultContent.globals} page={SITE_SCHEMA.defaultContent.pages.find((p) => p.slug === slug)} />
      </MemoryRouter>,
    );

  it("shows Logout on the home page's menu and Login when signed out", () => {
    state.user = { name: "Someone" };
    expect(render("home")).toContain(">Logout<");
    expect(render("home")).not.toContain(">Login<");
    state.user = null;
    expect(render("home")).toContain(">Login<");
  });

  it("keeps the inner pages' header as it was, with no menu", () => {
    state.user = { name: "Someone" };
    const html = render("about-us");
    expect(html).not.toContain("Logout");
    expect(html).not.toContain("nav-menu");
  });
});

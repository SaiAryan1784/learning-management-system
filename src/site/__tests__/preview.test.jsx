import { createRoot } from "react-dom/client";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseOrigins } from "../dashboardOrigins";
import { SITE_SCHEMA } from "../schema";
import SitePreviewPage from "../../pages/SitePreviewPage";

vi.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ user: null, logout: () => {} }) }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const seo = { title: "", description: "", image: null };
const page = { slug: "x", title: "X", seo, blocks: [{ id: "f", type: "faq", hidden: false, props: { heading: "Preview heading" } }] };
const message = (origin, data) => act(() => { window.dispatchEvent(new MessageEvent("message", { origin, data })); });
const render = { source: "cms-dashboard", type: "render", globals: SITE_SCHEMA.defaultContent.globals, page, selectedBlockId: "f" };

let root, el;
function mount() {
  el = document.createElement("div");
  document.body.appendChild(el);
  root = createRoot(el);
  act(() => root.render(<MemoryRouter><SitePreviewPage /></MemoryRouter>));
}

describe("parseOrigins", () => {
  it("reads a comma-separated list and ignores blanks and trailing slashes", () => {
    expect(parseOrigins("https://pheno3.com, http://localhost:5173/ ,")).toEqual(["https://pheno3.com", "http://localhost:5173"]);
    expect(parseOrigins("")).toEqual([]);
    expect(parseOrigins(undefined)).toEqual([]);
  });
});

describe("the preview page", () => {
  beforeEach(() => { Element.prototype.scrollIntoView = vi.fn(); });
  afterEach(() => { act(() => root.unmount()); document.body.innerHTML = ""; vi.unstubAllEnvs(); });

  it("renders nothing until the dashboard sends a page", () => {
    vi.stubEnv("VITE_CMS_DASHBOARD_ORIGINS", "http://localhost:5173");
    mount();
    expect(el.innerHTML).toBe("");
  });

  it("renders a page from a trusted origin, wraps blocks and scrolls the selected one", () => {
    vi.stubEnv("VITE_CMS_DASHBOARD_ORIGINS", "http://localhost:5173");
    mount();
    message("http://localhost:5173", render);
    expect(el.querySelector('[data-cms-block="f"]')).not.toBeNull();
    expect(el.textContent).toContain("Preview heading");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("ignores a message from any other origin", () => {
    vi.stubEnv("VITE_CMS_DASHBOARD_ORIGINS", "http://localhost:5173");
    mount();
    message("https://evil.test", render);
    expect(el.innerHTML).toBe("");
  });

  it("ignores every message when no origin is configured", () => {
    vi.stubEnv("VITE_CMS_DASHBOARD_ORIGINS", "");
    mount();
    message("http://localhost:5173", render);
    expect(el.innerHTML).toBe("");
  });

  it("ignores a malformed message", () => {
    vi.stubEnv("VITE_CMS_DASHBOARD_ORIGINS", "http://localhost:5173");
    mount();
    message("http://localhost:5173", { source: "cms-dashboard", type: "render", page: "nope" });
    message("http://localhost:5173", { source: "other", type: "render", globals: [], page });
    expect(el.innerHTML).toBe("");
  });

  it("cancels clicks on links and buttons", () => {
    vi.stubEnv("VITE_CMS_DASHBOARD_ORIGINS", "http://localhost:5173");
    mount();
    message("http://localhost:5173", render);
    const link = el.querySelector("a");
    const ev = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => { link.dispatchEvent(ev); });
    expect(ev.defaultPrevented).toBe(true);
  });
});

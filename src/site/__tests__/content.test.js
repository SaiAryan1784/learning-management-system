import { describe, expect, it } from "vitest";
import { safeHref } from "../safeHref";
import { imageUrl } from "../imageUrl";
import { resolveContent } from "../resolveContent";
import { SITE_SCHEMA } from "../schema";

const defaults = SITE_SCHEMA.defaultContent;
const seo = { title: "", description: "", image: null };
const page = (slug, extra = {}) => ({ slug, title: slug, seo, blocks: [{ id: "b", type: "faq", hidden: false, props: {} }], ...extra });
const publishedAbout = page("about-us", { title: "About, edited" });
const publishedNew = page("team");
const publishedHeader = { id: "header", type: "header", hidden: false, props: { menu: [] } };

describe("safeHref", () => {
  it.each([
    ["/register", "/register"],
    ["#pricing", "#pricing"],
    ["/#pricing", "/#pricing"],
    ["https://a.test/x", "https://a.test/x"],
    ["http://a.test", "http://a.test"],
    ["mailto:a@b.co", "mailto:a@b.co"],
    ["tel:+15551234", "tel:+15551234"],
    ["  /trimmed  ", "/trimmed"],
    ["HTTPS://A.TEST", "HTTPS://A.TEST"],
    ["javascript:alert(1)", "#"],
    [" JavaScript:alert(1)", "#"],
    ["java\tscript:alert(1)", "#"],
    ["data:text/html,x", "#"],
    ["vbscript:x", "#"],
    ["//evil.test", "#"],
    ["/\\evil.test", "#"],
    ["/\t/evil.test", "#"],
    ["service-details.html", "#"],
    ["", "#"],
    ["   ", "#"],
    [undefined, "#"],
    [null, "#"],
    [42, "#"],
  ])("safeHref(%j) is %j", (input, expected) => {
    expect(safeHref(input)).toBe(expected);
  });
});

describe("imageUrl", () => {
  it("builds image URLs from a media id or a bundled path", () => {
    expect(imageUrl({ mediaId: "abc", alt: "" })).toBe("/cms-api/media/abc");
    expect(imageUrl({ src: "/images/lms.png", alt: "" })).toBe("/images/lms.png");
    expect(imageUrl({ mediaId: "abc", src: "/images/lms.png", alt: "" })).toBe("/cms-api/media/abc");
    expect(imageUrl(null)).toBe("");
    expect(imageUrl(undefined)).toBe("");
    expect(imageUrl({ alt: "x" })).toBe("");
  });
  it("does not let an image carry a script address", () => {
    expect(imageUrl({ src: "javascript:alert(1)", alt: "" })).toBe("");
    expect(imageUrl({ src: "https://images.unsplash.com/a.jpg", alt: "" })).toBe("https://images.unsplash.com/a.jpg");
  });
});

describe("resolveContent", () => {
  it("uses all seven built-in pages when nothing is published", () => {
    expect(resolveContent(defaults, null)).toEqual(defaults);
  });

  it("uses all seven built-in pages when the API returned an empty site", () => {
    expect(resolveContent(defaults, { globals: null, pages: [] })).toEqual(defaults);
  });

  it("once anything is published, serves only what is published, plus a home page", () => {
    const out = resolveContent(defaults, { globals: null, pages: [publishedAbout, publishedNew] });
    expect(out.pages.map((p) => p.slug)).toEqual(["home", "about-us", "team"]); // blogs, resources etc. were deleted by an editor
    expect(out.pages[0]).toEqual(defaults.pages[0]); // home is never missing
    expect(out.pages[1]).toEqual(publishedAbout);
  });

  it("keeps a published home page where the editor put it", () => {
    const home = page("home", { title: "Home, edited" });
    const out = resolveContent(defaults, { globals: null, pages: [home, publishedNew] });
    expect(out.pages).toEqual([home, publishedNew]);
  });

  it("completes published globals that lack one of the site's global types", () => {
    const out = resolveContent(defaults, { globals: [publishedHeader], pages: [publishedAbout] });
    expect(out.globals.map((b) => b.type)).toEqual(["header", "footer"]);
    expect(out.globals[0]).toEqual(publishedHeader);
    expect(out.globals[1]).toEqual(defaults.globals[1]);
  });

  it("uses the built-in globals when only pages are published", () => {
    expect(resolveContent(defaults, { globals: null, pages: [publishedAbout] }).globals).toEqual(defaults.globals);
  });

  it("ignores a published global type the site does not have", () => {
    const stray = { id: "nav", type: "nav", hidden: false, props: {} };
    const out = resolveContent(defaults, { globals: [stray, publishedHeader], pages: [publishedAbout] });
    expect(out.globals.map((b) => b.type)).toEqual(["header", "footer"]);
  });

  it("does not mutate what it is given", () => {
    const before = JSON.stringify(defaults);
    resolveContent(defaults, { globals: [publishedHeader], pages: [publishedAbout] });
    expect(JSON.stringify(defaults)).toBe(before);
  });

  it("falls back to the built-in content for a malformed response", () => {
    expect(resolveContent(defaults, { pages: "nope" })).toEqual(defaults);
    expect(resolveContent(defaults, "nope")).toEqual(defaults);
    expect(resolveContent(defaults, { pages: [null, 7, { title: "no slug" }] })).toEqual(defaults);
  });
});

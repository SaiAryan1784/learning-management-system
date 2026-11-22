import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../../auth/AuthContext";
import { SITE_SCHEMA, ICON_NAMES } from "../schema";
import { BLOCK_COMPONENTS, GLOBAL_COMPONENTS } from "../blocks";
import SitePage from "../SitePage";
import { toRuns } from "../richText.js";
import RichText from "../RichText.jsx";

const render = (node, path = "/") =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>{node}</AuthProvider>
    </MemoryRouter>,
  );

describe("the site schema", () => {
  it("has a component for every block and global in the library", () => {
    expect(Object.keys(BLOCK_COMPONENTS).sort()).toEqual(SITE_SCHEMA.blocks.map((b) => b.type).sort());
    expect(Object.keys(GLOBAL_COMPONENTS).sort()).toEqual(["footer", "header"]);
    expect(SITE_SCHEMA.globals.map((g) => g.type).sort()).toEqual(["footer", "header"]);
  });

  it("is for the learning-opts site", () => {
    expect(SITE_SCHEMA.site).toBe("learning-opts");
    expect(SITE_SCHEMA.schemaVersion).toBe(1);
  });

  it("ships today's seven pages as the default content, at today's addresses", () => {
    expect(SITE_SCHEMA.defaultContent.pages.map((p) => p.slug)).toEqual([
      "home", "about-us", "blogs", "help-center", "resources", "contact-us", "employee-learning-cloud",
    ]);
    expect(SITE_SCHEMA.defaultContent.globals.map((b) => b.type)).toEqual(["header", "footer"]);
  });

  it("gives every default block props for every field its definition declares", () => {
    const defs = Object.fromEntries([...SITE_SCHEMA.blocks, ...SITE_SCHEMA.globals].map((d) => [d.type, d]));
    for (const b of [...SITE_SCHEMA.defaultContent.globals, ...SITE_SCHEMA.defaultContent.pages.flatMap((p) => p.blocks)])
      for (const f of defs[b.type].fields) expect(b.props, `${b.type}.${f.name}`).toHaveProperty(f.name);
  });

  it("gives every block definition defaults for every field it declares", () => {
    for (const d of [...SITE_SCHEMA.blocks, ...SITE_SCHEMA.globals])
      for (const f of d.fields) expect(d.defaults, `${d.type}.${f.name}`).toHaveProperty(f.name);
  });

  it("uses unique block ids within a page and respects each block's max", () => {
    const defs = Object.fromEntries(SITE_SCHEMA.blocks.map((d) => [d.type, d]));
    for (const page of SITE_SCHEMA.defaultContent.pages) {
      const ids = page.blocks.map((b) => b.id);
      expect(new Set(ids).size, page.slug).toBe(ids.length);
      for (const [type, def] of Object.entries(defs))
        if (def.max) expect(page.blocks.filter((b) => b.type === type).length, `${page.slug}/${type}`).toBeLessThanOrEqual(def.max);
    }
  });

  it("only uses icons from the icon list", () => {
    const names = new Set(ICON_NAMES);
    const walk = (fields, value, where) => {
      for (const f of fields) {
        const v = value?.[f.name];
        if (f.kind === "icon") expect(names.has(v), `${where}.${f.name} = ${v}`).toBe(true);
        else if (f.kind === "group" && v) walk(f.fields, v, `${where}.${f.name}`);
        else if (f.kind === "list" && f.fields && Array.isArray(v)) v.forEach((row, i) => walk(f.fields, row, `${where}.${f.name}[${i}]`));
      }
    };
    const defs = Object.fromEntries([...SITE_SCHEMA.blocks, ...SITE_SCHEMA.globals].map((d) => [d.type, d]));
    for (const b of SITE_SCHEMA.defaultContent.globals) walk(defs[b.type].fields, b.props, b.type);
    for (const p of SITE_SCHEMA.defaultContent.pages)
      for (const b of p.blocks) walk(defs[b.type].fields, b.props, `${p.slug}/${b.id}`);
  });

  it("is plain JSON", () => {
    expect(JSON.parse(JSON.stringify(SITE_SCHEMA))).toEqual(SITE_SCHEMA);
  });

  it("reserves every address the app already uses", () => {
    for (const s of ["login", "register", "forgot-password", "accept-invite", "dashboard", "admin", "api", "cms-api", "cms-preview", "assets", "images"])
      expect(SITE_SCHEMA.reservedSlugs).toContain(s);
    for (const s of ["home", "about-us", "blogs", "help-center", "resources", "contact-us", "employee-learning-cloud"])
      expect(SITE_SCHEMA.reservedSlugs).not.toContain(s);
  });
});

describe("rendering a page from blocks", () => {
  const seo = { title: "", description: "", image: null };

  it("skips a block it does not know and still renders the rest", () => {
    const page = {
      slug: "home", title: "t", seo,
      blocks: [
        { id: "x", type: "retired-block", hidden: false, props: {} },
        { id: "f", type: "faq", hidden: false, props: {} },
      ],
    };
    const html = render(<SitePage globals={SITE_SCHEMA.defaultContent.globals} page={page} />);
    expect(html).toContain('id="faq"');
    expect(html).not.toContain("retired-block");
  });

  it("fills missing props from the block's defaults", () => {
    const page = { slug: "home", title: "t", seo, blocks: [{ id: "f", type: "faq", hidden: false, props: {} }] };
    const html = render(<SitePage globals={SITE_SCHEMA.defaultContent.globals} page={page} />);
    expect(html).toContain("What is Learning Opts LMS used for?");
  });

  it("leaves hidden blocks out", () => {
    const page = { slug: "home", title: "t", seo, blocks: [{ id: "f", type: "faq", hidden: true, props: {} }] };
    expect(render(<SitePage globals={SITE_SCHEMA.defaultContent.globals} page={page} />)).not.toContain('id="faq"');
  });

  it("wraps each block for the dashboard only in preview", () => {
    const page = { slug: "home", title: "t", seo, blocks: [{ id: "f", type: "faq", hidden: false, props: {} }] };
    const plain = render(<SitePage globals={SITE_SCHEMA.defaultContent.globals} page={page} />);
    const preview = render(<SitePage preview globals={SITE_SCHEMA.defaultContent.globals} page={page} />);
    expect(plain).not.toContain("data-cms-block");
    expect(preview).toContain('data-cms-block="f"');
  });
});

describe("formatted text", () => {
  it("reads plain strings and runs alike, and drops what is not a run", () => {
    expect(toRuns("Hello")).toEqual([{ text: "Hello" }]);
    expect(toRuns([{ text: "a", bold: true }])).toEqual([{ text: "a", bold: true }]);
    expect(toRuns(undefined)).toEqual([]);
    expect(toRuns("")).toEqual([]);
    expect(toRuns([{ text: 5 }, null, { text: "ok" }])).toEqual([{ text: "ok" }]);
  });

  it("renders a plain string as exactly that string", () => {
    expect(renderToStaticMarkup(<RichText value="Just text" />)).toBe("Just text");
  });

  it("renders formatting as elements and neutralises an unsafe link", () => {
    const value = [
      { text: "Plain " },
      { text: "bold", bold: true },
      { text: " " },
      { text: "bad", href: "javascript:alert(1)" },
      { text: "ok", italic: true, href: "https://a.test" },
    ];
    expect(renderToStaticMarkup(<RichText value={value} />)).toBe(
      'Plain <strong>bold</strong> <a href="#" class="underline underline-offset-2">bad</a>' +
        '<a href="https://a.test" class="underline underline-offset-2" target="_blank" rel="noopener noreferrer"><em>ok</em></a>',
    );
  });
});

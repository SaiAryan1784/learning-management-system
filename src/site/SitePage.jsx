import { Fragment, useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { SITE_SCHEMA, PAGE_CHROME_DEFAULTS } from "./schema";
import { BLOCK_COMPONENTS, GLOBAL_COMPONENTS } from "./blocks";
import SiteLink from "./components/SiteLink";

const DEFINITIONS = Object.fromEntries([...SITE_SCHEMA.blocks, ...SITE_SCHEMA.globals].map((d) => [d.type, d]));

/** Page-wide layout settings live on the page's first section. */
function readChrome(page) {
  const first = page?.blocks?.[0];
  const own = first?.props?.pageChrome ?? DEFINITIONS[first?.type]?.defaults?.pageChrome;
  return { ...PAGE_CHROME_DEFAULTS, ...(own && typeof own === "object" ? own : {}) };
}

/** One block: its definition's defaults first, then what the block carries. */
function renderBlock(block, components, extra, preview) {
  const Component = components[block.type];
  if (!Component) return null; // a block this site no longer knows is skipped
  const props = { ...DEFINITIONS[block.type]?.defaults, ...block.props, ...extra };
  const node = <Component {...props} />;
  return preview ? (
    <div data-cms-block={block.id} style={{ display: "contents" }}>{node}</div>
  ) : node;
}

/**
 * One public page: the header, `<main>` with the visible blocks in order, the footer
 * and, where the page has it, the back-to-top link. This is the wrapper each page
 * rendered for itself before the CMS.
 */
export default function SitePage({ globals = [], page, preview = false, selectedBlockId = null }) { // eslint-disable-line no-unused-vars
  const chrome = readChrome(page);
  const blocks = (page?.blocks || []).filter((b) => b && !b.hidden);

  // Called once per page in an effect, with the options the page had before.
  useEffect(() => {
    AOS.init(chrome.animateOnce ? { duration: chrome.animationMs, once: true } : { duration: chrome.animationMs, loop: true });
  }, [page?.slug, chrome.animationMs, chrome.animateOnce]);
  // Sections an editor adds or reorders need measuring again.
  useEffect(() => {
    AOS.refreshHard();
  }, [blocks.map((b) => b.id).join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  const global = (type) => {
    const g = globals.find((b) => b.type === type);
    return g ? <Fragment key={type}>{renderBlock(g, GLOBAL_COMPONENTS, { chrome }, preview)}</Fragment> : null;
  };

  const Wrapper = chrome.wrapperClass ? "div" : Fragment;
  const wrapperProps = chrome.wrapperClass ? { className: chrome.wrapperClass } : {};

  return (
    <Wrapper {...wrapperProps}>
      {global("header")}
      <main className={chrome.mainClass || undefined}>
        {blocks.map((block) => (
          <Fragment key={block.id}>{renderBlock(block, BLOCK_COMPONENTS, {}, preview)}</Fragment>
        ))}
      </main>
      {global("footer")}
      {chrome.scrollTopButton && (
        <SiteLink href="#" id="scroll-top" className="scroll-top d-flex align-items-center justify-content-center">
          <i className="bi bi-arrow-up-short"></i>
        </SiteLink>
      )}
    </Wrapper>
  );
}

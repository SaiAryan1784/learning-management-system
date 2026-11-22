import { Fragment } from "react";
import { safeHref } from "./safeHref";
import { toRuns } from "./richText.js";

const LINK_CLASS = "underline underline-offset-2";

/**
 * Renders one paragraph of formatted text as React elements, never as HTML.
 * A run's elements nest as link, then bold, then italic. A plain string comes out
 * untouched, which is what keeps today's pages byte-for-byte the same.
 */
export default function RichText({ value }) {
  if (typeof value === "string") return value;
  const runs = toRuns(value);
  if (runs.length === 0) return null;
  return (
    <>
      {runs.map((run, i) => {
        let node = run.text;
        if (run.italic) node = <em>{node}</em>;
        if (run.bold) node = <strong>{node}</strong>;
        if (run.href) {
          const href = safeHref(run.href);
          const external = /^http/i.test(href);
          node = external ? (
            <a href={href} className={LINK_CLASS} target="_blank" rel="noopener noreferrer">{node}</a>
          ) : (
            <a href={href} className={LINK_CLASS}>{node}</a>
          );
        }
        return <Fragment key={i}>{node}</Fragment>;
      })}
    </>
  );
}

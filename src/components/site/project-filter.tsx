"use client";
import { Fragment, useState, type ReactNode } from "react";
import { motion } from "motion/react";

type Card = { id: string; tags: string[]; node: ReactNode };

/** Gliding-underline tag filter above the project grid. Tags come from the admin panel. */
export function ProjectFilter({ tags, cards }: { tags: [string, number][]; cards: Card[] }) {
  const [tag, setTag] = useState("All");
  const shown = tag === "All" ? cards : cards.filter((c) => c.tags.includes(tag));
  const all: [string, number][] = [["All", cards.length], ...tags];
  return (
    <div className="flex flex-col gap-5">
      {tags.length > 0 && (
        <div role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {all.map(([t, n]) => (
            <button
              key={t} type="button" role="tab" aria-selected={tag === t} onClick={() => setTag(t)}
              className={`relative pb-1.5 transition-colors ${tag === t ? "text-[color:var(--fg)]" : "text-[color:var(--muted)] hover:text-[color:var(--fg)]"}`}
            >
              {t} <sup className="font-mono text-[10px] text-[color:var(--faint)]">{n}</sup>
              {tag === t && <motion.span layoutId="project-filter-ul" className="absolute inset-x-0 -bottom-px h-px bg-[color:var(--accent-ink)]" />}
            </button>
          ))}
        </div>
      )}
      <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3" key={tag}>
        {shown.map((c) => <Fragment key={c.id}>{c.node}</Fragment>)}
      </div>
    </div>
  );
}

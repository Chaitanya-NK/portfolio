"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@kineticui/core";

export type MasonryProps = {
  children: React.ReactNode[];
  /** Columns by breakpoint: [base, sm, lg]. */
  columns?: [number, number, number];
  gap?: number;
  className?: string;
};

/** Pinterest-style grid that keeps reading order left-to-right and fades items in as they enter view. */
export function Masonry({ children, columns = [1, 2, 3], gap = 12, className }: MasonryProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [cols, setCols] = React.useState(columns[2]);
  // Items that have already faded in. When the column count changes, items move to another lane
  // and remount; without this they'd go back to invisible and wait to be scrolled into view again.
  const seen = React.useRef(new Set<number>());
  const [small, medium, large] = columns;
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = e!.contentRect.width;
      setCols(w >= 900 ? large : w >= 520 ? medium : small);
    });
    ro.observe(el);
    return () => ro.disconnect();
    // Depend on the numbers, not the array: an inline `columns` prop is a new array every render.
  }, [small, medium, large]);

  // Distribute round-robin so items read in order across the top row.
  const lanes: { child: React.ReactNode; index: number }[][] = Array.from({ length: cols }, () => []);
  React.Children.toArray(children).forEach((child, index) => lanes[index % cols]!.push({ child, index }));

  return (
    <div ref={ref} className={cn("flex items-start", className)} style={{ gap }}>
      {lanes.map((lane, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
          {lane.map(({ child, index }) => (
            <motion.div
              key={index}
              initial={reduce || seen.current.has(index) ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              onViewportEnter={() => seen.current.add(index)}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.05 }}
            >
              {child}
            </motion.div>
          ))}
        </div>
      ))}
    </div>
  );
}

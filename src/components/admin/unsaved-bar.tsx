"use client";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/kinetic/button";

/** Floating "unsaved changes" bar for admin forms (Kinetic settings-page pattern). */
export function UnsavedBar({ show, pending, onDiscard, disabled }: { show: boolean; pending: boolean; onDiscard: () => void; disabled?: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="region" aria-label="Unsaved changes"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-[min(92%,34rem)] items-center gap-3 rounded-2xl border border-border-strong bg-surface-raised px-4 py-3 shadow-overlay"
        >
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-warning" />
          <p className="min-w-0 flex-1 text-sm font-medium text-foreground">You have unsaved changes</p>
          <Button type="button" variant="ghost" size="sm" onClick={onDiscard}>Discard</Button>
          <Button type="submit" size="sm" disabled={pending || disabled}>{pending ? "Saving…" : "Save"}</Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

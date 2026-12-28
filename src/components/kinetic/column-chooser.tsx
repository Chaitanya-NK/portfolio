"use client";

import * as React from "react";
import { cn } from "@kineticui/core";
import { ColumnsIcon } from "@kineticui/icons";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { TransferList, type TransferItem } from "./transfer-list";
import type { ColumnPin, DataTableColumn, DataTableColumnApi, DataTableColumnState } from "./data-table";
import { useLocale } from "./locale-provider";

export type ColumnChooserColumn = {
  key: string;
  label: string;
  description?: string;
  /** Always shown; can't be hidden. */
  required?: boolean;
  pin?: ColumnPin;
};

export type ColumnChooserProps = {
  /** Pass a DataTable's column API (from `toolbar={(api) => …}`), or use `columns` + `value` below. */
  api?: DataTableColumnApi<any>;
  /** Standalone: every column, in default order. */
  columns?: ColumnChooserColumn[];
  /** Standalone: visible keys in order. */
  value?: string[];
  onValueChange?: (visible: string[]) => void;
  /** Standalone: save the choice in localStorage under this key. */
  storageKey?: string;
  /** Replace the default "Columns" button. */
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
};

const label = (c: DataTableColumn<unknown>) => c.label ?? (typeof c.header === "string" ? c.header : c.key);

/** Read a choice saved by a standalone ColumnChooser (handy for the first render). */
export function readSavedColumns(storageKey: string): string[] | null {
  try {
    const raw = localStorage.getItem(`kinetic-columns:${storageKey}`);
    return raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    return null;
  }
}

/**
 * A "Columns" button that opens a transfer list in a dialog: pick which columns to show and their
 * order, then Apply. With a DataTable `api` it writes the table's column state (saved by the
 * table's `storageKey`); standalone it saves to localStorage itself.
 */
export function ColumnChooser({ api, columns, value, onValueChange, storageKey, trigger, title: titleProp, description: descriptionProp, className }: ColumnChooserProps) {
  const { t } = useLocale();
  const title = titleProp ?? t("chooseColumns");
  const description = descriptionProp ?? t("chooseColumnsHint");
  const [open, setOpen] = React.useState(false);

  // Normalise both modes into: all columns + the current visible order.
  const all: ColumnChooserColumn[] = api
    ? api.order.map((k) => {
        const c = api.columns.find((x) => x.key === k)!;
        return { key: k, label: label(c as DataTableColumn<unknown>), required: c.hideable === false, pin: api.pinOf(k) };
      })
    : (columns ?? []);
  const [saved, setSaved] = React.useState<string[] | null>(null);
  React.useEffect(() => {
    if (!api && storageKey) setSaved(readSavedColumns(storageKey));
  }, [api, storageKey]);
  const current = api ? api.order.filter((k) => !api.hidden.has(k)) : (value ?? saved ?? all.map((c) => c.key));

  const [draft, setDraft] = React.useState<string[]>(current);
  React.useEffect(() => {
    if (open) setDraft(current);
    // Only reset the draft when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const items: TransferItem[] = all.map((c) => ({
    value: c.key,
    label: c.label,
    text: c.label,
    description: c.description ?? (c.pin ? t(c.pin === "left" ? "pinnedLeft" : "pinnedRight") : undefined),
    locked: c.required,
  }));

  // Required columns can't be removed; keep them on the chosen side.
  const safeDraft = [...draft, ...all.filter((c) => c.required && !draft.includes(c.key)).map((c) => c.key)];
  const changed = safeDraft.join() !== current.join();

  const apply = () => {
    if (api) {
      const hiddenKeys = api.order.filter((k) => !safeDraft.includes(k));
      const order = [...safeDraft, ...hiddenKeys];
      const next: DataTableColumnState = { ...api.state, order, hidden: hiddenKeys };
      api.setState(next);
    } else {
      onValueChange?.(safeDraft);
      if (storageKey) {
        try {
          localStorage.setItem(`kinetic-columns:${storageKey}`, JSON.stringify(safeDraft));
        } catch {}
        setSaved(safeDraft);
      }
    }
    setOpen(false);
  };

  const resetToDefault = () => {
    if (api) {
      setDraft(api.columns.filter((c) => !c.hidden).map((c) => c.key));
    } else {
      setDraft(all.map((c) => c.key));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className={cn("gap-1.5", className)}>
            <ColumnsIcon size={14} aria-hidden />
            {t("columns")}
            <span className="rounded-md bg-surface-overlay px-1.5 font-mono text-[10px] tabular-nums text-subtle">
              {current.length}/{all.length}
            </span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <TransferList className="mt-2" items={items} value={safeDraft} onValueChange={setDraft} availableTitle={t("hidden")} chosenTitle={t("shown")} height={260} />
        <DialogFooter className="mt-4 items-center">
          <Button variant="ghost" size="sm" onClick={resetToDefault} className="sm:me-auto">
            Reset to default
          </Button>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={apply} disabled={!changed || safeDraft.length === 0}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

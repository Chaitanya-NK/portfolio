"use client";

import * as React from "react";
import { cn, useControllableState } from "@kineticui/core";
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon, GripVerticalIcon, LockIcon, SearchIcon } from "@kineticui/icons";
import { useLocale } from "./locale-provider";

export type TransferItem = {
  value: string;
  label: React.ReactNode;
  /** Plain text for search and announcements when `label` isn't a string. */
  text?: string;
  description?: React.ReactNode;
  /** Can't be moved to the other side. */
  locked?: boolean;
  disabled?: boolean;
};

export type TransferListProps = {
  items: TransferItem[];
  /** Values on the right ("chosen") side, in order. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Let people reorder the chosen side (drag, or Alt+Arrow keys). Default true. */
  reorderable?: boolean;
  /** Show a search box above each side. Default true. */
  searchable?: boolean;
  availableTitle?: React.ReactNode;
  chosenTitle?: React.ReactNode;
  /** Height of each list. Default 280. */
  height?: number;
  className?: string;
};

const textOf = (i: TransferItem) => i.text ?? (typeof i.label === "string" ? i.label : i.value);

/**
 * Two lists side by side: move items between "Available" and "Chosen", and order the chosen ones.
 * Fully keyboard-operable: arrows move focus, Space selects, Enter moves, Alt+Arrow reorders.
 */
export function TransferList({
  items,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  reorderable = true,
  searchable = true,
  availableTitle = "Available",
  chosenTitle = "Chosen",
  height = 280,
  className,
}: TransferListProps) {
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [announce, setAnnounce] = React.useState("");
  const byValue = React.useMemo(() => new Map(items.map((i) => [i.value, i])), [items]);
  const chosen = value.map((v) => byValue.get(v)).filter(Boolean) as TransferItem[];
  const chosenSet = new Set(value);
  const available = items.filter((i) => !chosenSet.has(i.value));

  const movable = (i: TransferItem) => !i.locked && !i.disabled;
  const pickedLeft = available.filter((i) => picked.has(i.value) && movable(i));
  const pickedRight = chosen.filter((i) => picked.has(i.value) && movable(i));

  const commit = (next: string[], message: string) => {
    setValue(next);
    setAnnounce(message);
  };
  const plural = (n: number) => `${n} item${n === 1 ? "" : "s"}`;
  const toRight = (list: TransferItem[]) => {
    if (!list.length) return;
    commit([...value, ...list.map((i) => i.value)], `${list.length === 1 ? textOf(list[0]!) : plural(list.length)} moved to ${typeof chosenTitle === "string" ? chosenTitle : "chosen"}`);
    setPicked((p) => new Set([...p].filter((v) => !list.some((i) => i.value === v))));
  };
  const toLeft = (list: TransferItem[]) => {
    if (!list.length) return;
    const drop = new Set(list.map((i) => i.value));
    commit(value.filter((v) => !drop.has(v)), `${list.length === 1 ? textOf(list[0]!) : plural(list.length)} moved to ${typeof availableTitle === "string" ? availableTitle : "available"}`);
    setPicked((p) => new Set([...p].filter((v) => !drop.has(v))));
  };
  const reorder = (v: string, to: number) => {
    const from = value.indexOf(v);
    if (from < 0 || to < 0 || to >= value.length || from === to) return;
    const next = [...value];
    next.splice(from, 1);
    next.splice(to, 0, v);
    commit(next, `${textOf(byValue.get(v)!)} moved to position ${to + 1} of ${next.length}`);
  };
  const togglePick = (v: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(v)) n.delete(v);
      else n.add(v);
      return n;
    });

  const single = pickedRight.length === 1 ? pickedRight[0]! : null;
  const singleIdx = single ? value.indexOf(single.value) : -1;

  return (
    <div className={cn("grid w-full grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]", className)}>
      <Pane
        side="left"
        title={availableTitle}
        list={available}
        picked={picked}
        onPick={togglePick}
        onPickAll={(vals, on) => setPicked((p) => new Set(on ? [...p, ...vals] : [...p].filter((x) => !vals.includes(x))))}
        onActivate={(i) => toRight([i])}
        searchable={searchable}
        height={height}
      />
      <div className="flex flex-row justify-center gap-1.5 sm:flex-col" role="group" aria-label="Move items">
        <MoveButton label="Move all to the right" disabled={!available.some(movable)} onClick={() => toRight(available.filter(movable))} icon={<ChevronsRightIcon size={15} />} />
        <MoveButton label="Move selected to the right" disabled={!pickedLeft.length} onClick={() => toRight(pickedLeft)} icon={<ChevronRightIcon size={15} />} primary />
        <MoveButton label="Move selected to the left" disabled={!pickedRight.length} onClick={() => toLeft(pickedRight)} icon={<ChevronLeftIcon size={15} />} primary />
        <MoveButton label="Move all to the left" disabled={!chosen.some(movable)} onClick={() => toLeft(chosen.filter(movable))} icon={<ChevronsLeftIcon size={15} />} />
        {reorderable && (
          <>
            <span aria-hidden className="mx-1 w-px self-stretch bg-border sm:mx-0 sm:my-1 sm:h-px sm:w-auto" />
            <MoveButton label="Move selected up" disabled={!single || singleIdx <= 0} onClick={() => single && reorder(single.value, singleIdx - 1)} icon={<ArrowUpIcon size={15} />} />
            <MoveButton label="Move selected down" disabled={!single || singleIdx >= value.length - 1} onClick={() => single && reorder(single.value, singleIdx + 1)} icon={<ArrowDownIcon size={15} />} />
          </>
        )}
      </div>
      <Pane
        side="right"
        title={chosenTitle}
        list={chosen}
        picked={picked}
        onPick={togglePick}
        onPickAll={(vals, on) => setPicked((p) => new Set(on ? [...p, ...vals] : [...p].filter((x) => !vals.includes(x))))}
        onActivate={(i) => movable(i) && toLeft([i])}
        onReorder={reorderable ? reorder : undefined}
        indexOf={(v) => value.indexOf(v)}
        searchable={searchable}
        height={height}
      />
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

function MoveButton({ label, icon, onClick, disabled, primary }: { label: string; icon: React.ReactNode; onClick: () => void; disabled?: boolean; primary?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-9 place-items-center rounded-[10px] border transition-[background-color,color,transform] active:scale-95 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        primary ? "border-transparent bg-accent text-accent-foreground hover:brightness-105" : "border-border bg-surface text-muted hover:bg-surface-raised hover:text-foreground",
        "[&_svg]:max-sm:rotate-90",
      )}
    >
      {icon}
    </button>
  );
}

type PaneProps = {
  side: "left" | "right";
  title: React.ReactNode;
  list: TransferItem[];
  picked: Set<string>;
  onPick: (v: string) => void;
  onPickAll: (values: string[], on: boolean) => void;
  onActivate: (i: TransferItem) => void;
  onReorder?: (v: string, to: number) => void;
  indexOf?: (v: string) => number;
  searchable: boolean;
  height: number;
};

function Pane({ side, title, list, picked, onPick, onPickAll, onActivate, onReorder, indexOf, searchable, height }: PaneProps) {
  const { t } = useLocale();
  const [q, setQ] = React.useState("");
  const [focus, setFocus] = React.useState(0);
  const [dragging, setDragging] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<number | null>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const titleId = React.useId();
  const query = q.trim().toLowerCase();
  const shown = query ? list.filter((i) => textOf(i).toLowerCase().includes(query)) : list;
  const selectable = shown.filter((i) => !i.disabled && !i.locked).map((i) => i.value);
  const all = selectable.length > 0 && selectable.every((v) => picked.has(v));
  const some = selectable.some((v) => picked.has(v));
  const pickedCount = list.filter((i) => picked.has(i.value)).length;
  const cur = Math.min(focus, Math.max(0, shown.length - 1));
  const canReorder = !!onReorder && !query;

  const focusOption = (i: number) => {
    setFocus(i);
    requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLElement>("[role=option]")[i]?.focus());
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const item = shown[cur];
    if (!item) return;
    if (canReorder && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      const idx = indexOf!(item.value);
      onReorder!(item.value, idx + (e.key === "ArrowUp" ? -1 : 1));
      focusOption(Math.max(0, Math.min(shown.length - 1, cur + (e.key === "ArrowUp" ? -1 : 1))));
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusOption(Math.min(shown.length - 1, cur + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusOption(Math.max(0, cur - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      focusOption(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusOption(shown.length - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      if (!item.disabled && !item.locked) onPick(item.value);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!item.disabled && !item.locked) {
        onActivate(item);
        focusOption(Math.min(cur, shown.length - 2));
      }
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      onPickAll(selectable, !all);
    }
  };

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={all ? true : some ? "mixed" : false}
          aria-label={`Select all in ${typeof title === "string" ? title : side === "left" ? "available" : "chosen"}`}
          disabled={!selectable.length}
          onClick={() => onPickAll(selectable, !all)}
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors disabled:opacity-40",
            all || some ? "border-accent bg-accent text-accent-foreground" : "border-border-strong hover:border-muted",
          )}
        >
          {some && !all ? <span className="h-0.5 w-2 rounded bg-current" /> : all ? <Tick /> : null}
        </button>
        <span id={titleId} className="font-display text-sm font-medium">
          {title}
        </span>
        <span className="ms-auto font-mono text-[11px] tabular-nums text-subtle">
          {pickedCount ? `${pickedCount}/` : ""}
          {list.length}
        </span>
      </div>
      {searchable && (
        <label className="flex items-center gap-2 border-b border-border px-3.5 py-2 text-sm">
          <SearchIcon size={14} className="shrink-0 text-subtle" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("filter")}
            aria-label={`Filter ${typeof title === "string" ? title : side === "left" ? "available" : "chosen"}`}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-subtle"
          />
        </label>
      )}
      <ul
        ref={listRef}
        role="listbox"
        aria-multiselectable
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className="overflow-y-auto p-1.5"
        style={{ height }}
      >
        {shown.length === 0 ? (
          <li role="presentation" className="grid h-full place-items-center px-4 text-center text-xs text-subtle">
            {query ? "No matches" : side === "left" ? "Everything is chosen" : "Nothing chosen yet"}
          </li>
        ) : (
          shown.map((item, i) => {
            const isPicked = picked.has(item.value);
            const fixed = item.locked || item.disabled;
            return (
              <li
                key={item.value}
                role="option"
                aria-selected={isPicked}
                aria-disabled={fixed || undefined}
                tabIndex={i === cur ? 0 : -1}
                draggable={canReorder && !item.disabled}
                onDragStart={(e) => {
                  setDragging(item.value);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", item.value);
                }}
                onDragOver={(e) => {
                  if (!dragging) return;
                  e.preventDefault();
                  if (over !== i) setOver(i);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragging) onReorder!(dragging, indexOf!(item.value));
                  setDragging(null);
                  setOver(null);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  setOver(null);
                }}
                onFocus={() => setFocus(i)}
                onClick={() => {
                  setFocus(i);
                  if (!fixed) onPick(item.value);
                }}
                onDoubleClick={() => !fixed && onActivate(item)}
                className={cn(
                  "group relative flex animate-[kn-pop_0.2s_var(--ease-kn-out)] cursor-pointer select-none items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm outline-none transition-colors",
                  "hover:bg-surface-raised focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  isPicked && "bg-accent-soft/60 hover:bg-accent-soft/80",
                  fixed && "cursor-default",
                  item.disabled && "opacity-45",
                  dragging === item.value && "opacity-40",
                )}
              >
                {over === i && dragging && dragging !== item.value && <span aria-hidden className="absolute inset-x-2 -top-px h-0.5 rounded-full bg-accent" />}
                {canReorder && <GripVerticalIcon size={14} aria-hidden className="-ms-1 shrink-0 cursor-grab text-subtle opacity-50 group-hover:opacity-100" />}
                <span
                  aria-hidden
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors",
                    isPicked ? "border-accent bg-accent text-accent-foreground" : "border-border-strong",
                    fixed && "opacity-0",
                  )}
                >
                  {isPicked && <Tick />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{item.label}</span>
                  {item.description && <span className="block truncate text-xs text-subtle">{item.description}</span>}
                </span>
                {item.locked && (
                  <>
                    <LockIcon size={13} aria-hidden className="shrink-0 text-subtle" />
                    <span className="sr-only">(locked)</span>
                  </>
                )}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M2.5 6.5l2.3 2.2L9.5 3.5" />
    </svg>
  );
}

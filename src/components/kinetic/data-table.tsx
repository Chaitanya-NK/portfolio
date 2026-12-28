"use client";

import * as React from "react";
import { cn, isRtl, arrowIntent, useControllableState, useDirection } from "@kineticui/core";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  EyeOffIcon,
  LockIcon,
  MoreIcon,
  PinIcon,
  RefreshIcon,
  SearchIcon,
} from "@kineticui/icons";
import { ColumnChooser } from "./column-chooser";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";
import { InfiniteScrollLoader, useInfiniteScroll } from "./infinite-scroll";
import { useLocale } from "./locale-provider";

/* ------------------------------------------------------------------ types */

export type ColumnPin = "left" | "right";

export type DataTableColumn<T> = {
  key: string;
  header: React.ReactNode;
  /** Plain-text name for menus, the column chooser and screen readers when `header` isn't a string. */
  label?: string;
  /** Value used for sorting and search. Defaults to row[key]. */
  accessor?: (row: T) => string | number | Date | null | undefined;
  /** Custom cell. See `cells` for ready-made link, image, popup, date, history, badge and tag cells. */
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  /** Starting width. Numbers are pixels. */
  width?: number | string;
  minWidth?: number;
  maxWidth?: number;
  /** Override the table's `resizableColumns` for this column. */
  resizable?: boolean;
  /** Override the table's `reorderableColumns` for this column. */
  reorderable?: boolean;
  /** Keep this column stuck to an edge while the table scrolls sideways. */
  pin?: ColumnPin;
  /** Lock the pin so people can't unpin or move it (e.g. a name or actions column). */
  lockPin?: boolean;
  /** Start hidden; people can show it from the column menu or chooser. */
  hidden?: boolean;
  /** Set false to keep the column always visible. */
  hideable?: boolean;
};

/** Everything people can change about the columns. Persist it with `storageKey`, or control it. */
export type DataTableColumnState = {
  order?: string[];
  widths?: Record<string, number>;
  hidden?: string[];
  pinned?: Record<string, ColumnPin | "none">;
};

export type DataTableProps<T> = {
  data: T[];
  columns: DataTableColumn<T>[];
  /** Unique id per row. */
  getRowId: (row: T) => string;
  /** Show a search box that filters across columns. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Row checkboxes plus a bulk-action bar. */
  selectable?: boolean;
  bulkActions?: (selected: T[], clear: () => void) => React.ReactNode;
  /** Rows per page, or per batch in infinite mode. */
  pageSize?: number;
  /** "pages" (default), "infinite" (load as you scroll) or "none" (every row). */
  pagination?: "pages" | "infinite" | "none";
  /**
   * Infinite mode: fetch the next batch and append it to `data`. Without it, infinite mode reveals
   * `data` that's already loaded, `pageSize` rows at a time.
   */
  onLoadMore?: () => void | Promise<unknown>;
  /** Infinite mode with `onLoadMore`: whether the server has more rows. */
  hasMore?: boolean;
  /** Infinite mode with `onLoadMore`: set while a batch is loading (optional if onLoadMore returns a promise). */
  loadingMore?: boolean;
  /** Fixed height with a sticky header and internal scrolling. Defaults to 480px in infinite mode. */
  maxHeight?: number | string;
  /** Drag a header's edge (or use arrow keys on it) to resize. */
  resizableColumns?: boolean;
  /** Drag headers to reorder them. */
  reorderableColumns?: boolean;
  /** A ⋯ menu on each header for sorting, pinning, moving and hiding. */
  columnMenu?: boolean;
  /** A "Columns" button in the toolbar that opens a column chooser dialog. */
  columnChooser?: boolean;
  columnState?: DataTableColumnState;
  defaultColumnState?: DataTableColumnState;
  onColumnStateChange?: (state: DataTableColumnState) => void;
  /** Save column order, widths, visibility and pins in localStorage under this key. */
  storageKey?: string;
  /** Extra controls next to the search box. Receives the column API for building your own controls. */
  toolbar?: React.ReactNode | ((api: DataTableColumnApi<T>) => React.ReactNode);
  emptyMessage?: React.ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
};

export type DataTableColumnApi<T> = {
  columns: DataTableColumn<T>[];
  /** Keys in display order, including hidden ones. */
  order: string[];
  hidden: Set<string>;
  pinOf: (key: string) => ColumnPin | undefined;
  setState: (next: DataTableColumnState) => void;
  state: DataTableColumnState;
  reset: () => void;
};

type Sort = { key: string; dir: "asc" | "desc" } | null;

const labelOf = <T,>(c: DataTableColumn<T>) => c.label ?? (typeof c.header === "string" ? c.header : c.key);
const DEFAULT_W = 160;
const SELECT_W = 44;

/* ------------------------------------------------------------------ pieces */

function Check({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate?: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cn(
        "flex size-4 items-center justify-center rounded-[5px] border transition-colors",
        checked || indeterminate ? "border-accent bg-accent text-accent-foreground" : "border-border-strong hover:border-muted",
      )}
    >
      {indeterminate ? <span className="h-0.5 w-2 rounded bg-current" /> : checked ? (
        <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M2.5 6.5l2.3 2.2L9.5 3.5" /></svg>
      ) : null}
    </button>
  );
}

/** Opaque backgrounds for pinned cells, so content scrolling underneath doesn't show through. */
const pinnedCellBg =
  "bg-surface group-hover:bg-surface-raised group-data-[selected]:bg-[color-mix(in_oklab,var(--kn-accent-soft)_50%,var(--kn-surface))]";

/* ------------------------------------------------------------------ table */

/**
 * Sortable, searchable table with row selection and bulk actions, pages or infinite scroll,
 * and columns people can resize, reorder, pin and hide (saved with `storageKey`).
 */
export function DataTable<T>({
  data,
  columns,
  getRowId,
  searchable = true,
  searchPlaceholder: searchPlaceholderProp,
  selectable,
  bulkActions,
  pageSize = 8,
  pagination = "pages",
  onLoadMore,
  hasMore,
  loadingMore,
  maxHeight,
  resizableColumns = false,
  reorderableColumns = false,
  columnMenu = false,
  columnChooser = false,
  columnState: columnStateProp,
  defaultColumnState,
  onColumnStateChange,
  storageKey,
  toolbar,
  emptyMessage: emptyMessageProp,
  onRowClick,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<Sort>(null);
  const [page, setPage] = React.useState(0);
  const [shown, setShown] = React.useState(pageSize);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [announce, setAnnounce] = React.useState("");

  /* ---- column state (controlled, uncontrolled or saved) */
  const storageId = storageKey ? `kinetic-table:${storageKey}` : null;
  const [state, setStateRaw] = useControllableState<DataTableColumnState>({
    value: columnStateProp,
    defaultValue: defaultColumnState ?? {},
    onChange: onColumnStateChange,
  });
  const loadedFromStorage = React.useRef(false);
  React.useEffect(() => {
    // Read after mount so server and client render the same markup first.
    if (!storageId || columnStateProp) return;
    try {
      const raw = localStorage.getItem(storageId);
      if (raw) setStateRaw(JSON.parse(raw) as DataTableColumnState);
    } catch {}
    loadedFromStorage.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageId]);
  const setState = React.useCallback(
    (next: DataTableColumnState) => {
      setStateRaw(next);
      if (storageId) {
        try {
          localStorage.setItem(storageId, JSON.stringify(next));
        } catch {}
      }
    },
    [setStateRaw, storageId],
  );
  const reset = React.useCallback(() => {
    setStateRaw(defaultColumnState ?? {});
    if (storageId) {
      try {
        localStorage.removeItem(storageId);
      } catch {}
    }
    setAnnounce(t("columnsReset"));
  }, [setStateRaw, storageId, defaultColumnState]);

  const byKey = React.useMemo(() => new Map(columns.map((c) => [c.key, c])), [columns]);
  const order = React.useMemo(() => {
    const known = (state.order ?? []).filter((k) => byKey.has(k));
    return [...known, ...columns.map((c) => c.key).filter((k) => !known.includes(k))];
  }, [state.order, columns, byKey]);
  const hidden = React.useMemo(() => new Set(state.hidden ?? columns.filter((c) => c.hidden).map((c) => c.key)), [state.hidden, columns]);
  const pinOf = React.useCallback(
    (key: string): ColumnPin | undefined => {
      const c = byKey.get(key);
      if (!c) return undefined;
      if (c.lockPin) return c.pin;
      const p = state.pinned?.[key];
      return p === "none" ? undefined : (p ?? c.pin);
    },
    [byKey, state.pinned],
  );

  const visibleCols = order.map((k) => byKey.get(k)!).filter((c) => !hidden.has(c.key));
  const left = visibleCols.filter((c) => pinOf(c.key) === "left");
  const right = visibleCols.filter((c) => pinOf(c.key) === "right");
  const middle = visibleCols.filter((c) => !pinOf(c.key));
  const display = [...left, ...middle, ...right];
  const api: DataTableColumnApi<T> = { columns, order, hidden, pinOf, setState, state, reset };

  /* ---- widths and pinned offsets */
  const tableRef = React.useRef<HTMLTableElement>(null);
  const { t } = useLocale();
  const searchPlaceholder = searchPlaceholderProp ?? t("search");
  const emptyMessage = emptyMessageProp ?? t("noResults");
  const scrollRef = React.useRef<HTMLDivElement>(null);
  // Pins and moves are logical (start/end); labels name the side the user sees.
  const rtl = useDirection(scrollRef) === "rtl";
  const [measured, setMeasured] = React.useState<Record<string, number>>({});
  const [dragWidth, setDragWidth] = React.useState<{ key: string; w: number } | null>(null);
  const widthOf = (c: DataTableColumn<T>) =>
    dragWidth?.key === c.key ? dragWidth.w : (state.widths?.[c.key] ?? (typeof c.width === "number" ? c.width : undefined));
  const fixedLayout = resizableColumns && Object.keys(measured).length > 0;

  React.useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const measure = () => {
      const next: Record<string, number> = {};
      table.querySelectorAll<HTMLTableCellElement>("thead th[data-col]").forEach((th) => (next[th.dataset.col!] = th.offsetWidth));
      setMeasured((m) => (Object.keys(next).every((k) => m[k] === next[k]) && Object.keys(m).length === Object.keys(next).length ? m : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(table);
    return () => ro.disconnect();
  });

  const colWidth = (c: DataTableColumn<T>) => widthOf(c) ?? measured[c.key] ?? DEFAULT_W;
  const selW = selectable ? SELECT_W : 0;
  const offsets: Record<string, number> = {};
  {
    let x = selW;
    for (const c of left) {
      offsets[c.key] = x;
      x += colWidth(c);
    }
    x = 0;
    for (const c of [...right].reverse()) {
      offsets[c.key] = x;
      x += colWidth(c);
    }
  }
  const totalWidth = selW + display.reduce((s, c) => s + colWidth(c), 0);

  /* ---- rows */
  const value = React.useCallback(
    (row: T, col: DataTableColumn<T>) => (col.accessor ? col.accessor(row) : (row as Record<string, unknown>)[col.key]) as string | number | Date | null | undefined,
    [],
  );

  const rows = React.useMemo(() => {
    let out = data;
    const q = query.trim().toLowerCase();
    if (q) out = out.filter((r) => columns.some((c) => !hidden.has(c.key) && String(value(r, c) ?? "").toLowerCase().includes(q)));
    if (sort) {
      const col = byKey.get(sort.key);
      if (col) {
        out = [...out].sort((a, b) => {
          const va = value(a, col);
          const vb = value(b, col);
          const na = va instanceof Date ? va.getTime() : va;
          const nb = vb instanceof Date ? vb.getTime() : vb;
          const r = typeof na === "number" && typeof nb === "number" ? na - nb : String(na ?? "").localeCompare(String(nb ?? ""), undefined, { numeric: true });
          return sort.dir === "asc" ? r : -r;
        });
      }
    }
    return out;
  }, [data, query, sort, columns, value, hidden, byKey]);

  const infinite = pagination === "infinite";
  const server = infinite && !!onLoadMore;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible =
    pagination === "pages" ? rows.slice(current * pageSize, current * pageSize + pageSize)
    : infinite && !server ? rows.slice(0, shown)
    : rows;
  const more = server ? !!hasMore : infinite && shown < rows.length;

  React.useEffect(() => setShown(pageSize), [query, sort, pageSize]);
  const { sentinelRef, loading } = useInfiniteScroll({
    onLoadMore: server ? onLoadMore! : () => setShown((s) => s + pageSize),
    hasMore: more,
    loading: loadingMore,
    root: scrollRef,
    rootMargin: "160px",
    disabled: !infinite,
  });

  const visibleIds = visible.map(getRowId);
  const allOnPage = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id));
  const someOnPage = visibleIds.some((id) => selected.has(id));
  const selectedRows = data.filter((r) => selected.has(getRowId(r)));
  const clear = () => setSelected(new Set());
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const setSortTo = (key: string, dir: "asc" | "desc" | null) => {
    setSort(dir ? { key, dir } : null);
    setPage(0);
  };
  const cycleSort = (key: string) => setSort((s) => (s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));

  /* ---- column actions */
  const move = (key: string, toKey: string, side: "before" | "after") => {
    if (key === toKey) return;
    const next = order.filter((k) => k !== key);
    const i = next.indexOf(toKey);
    next.splice(side === "before" ? i : i + 1, 0, key);
    setState({ ...state, order: next });
    setAnnounce(`${labelOf(byKey.get(key)!)} moved ${side} ${labelOf(byKey.get(toKey)!)}`);
  };
  const shift = (key: string, dir: -1 | 1) => {
    const group = display.filter((c) => pinOf(c.key) === pinOf(key));
    const i = group.findIndex((c) => c.key === key);
    const target = group[i + dir];
    if (target) move(key, target.key, dir < 0 ? "before" : "after");
  };
  const pin = (key: string, p: ColumnPin | "none") => {
    setState({ ...state, pinned: { ...state.pinned, [key]: p } });
    setAnnounce(`${labelOf(byKey.get(key)!)} ${p === "none" ? "unpinned" : `pinned ${p}`}`);
  };
  const hide = (key: string) => {
    setState({ ...state, hidden: [...hidden, key] });
    setAnnounce(`${labelOf(byKey.get(key)!)} hidden`);
  };
  const commitWidth = (key: string, w: number) => setState({ ...state, widths: { ...state.widths, [key]: Math.round(w) } });
  const resetWidth = (key: string) => {
    const { [key]: _, ...rest } = state.widths ?? {};
    setState({ ...state, widths: rest });
  };

  /* ---- drag to reorder (HTML drag and drop; the ⋯ menu covers keyboard and touch) */
  const [dragKey, setDragKey] = React.useState<string | null>(null);
  const [dropAt, setDropAt] = React.useState<{ key: string; side: "before" | "after" } | null>(null);
  const canReorder = (c: DataTableColumn<T>) => (c.reorderable ?? reorderableColumns) && !c.lockPin;

  const pinStyle = (c: DataTableColumn<T>): React.CSSProperties | undefined => {
    const p = pinOf(c.key);
    if (!p) return undefined;
    // "left" pins to the inline start and "right" to the end, so pinned columns mirror in RTL.
    return p === "left" ? { position: "sticky", insetInlineStart: offsets[c.key] } : { position: "sticky", insetInlineEnd: offsets[c.key] };
  };
  const lastLeft = left[left.length - 1]?.key;
  const firstRight = right[0]?.key;
  const edgeShadow = (c: DataTableColumn<T>) =>
    c.key === lastLeft ? "shadow-[8px_0_10px_-8px_rgb(0_0_0/0.35)]" : c.key === firstRight ? "shadow-[-8px_0_10px_-8px_rgb(0_0_0/0.35)]" : "";

  const height = maxHeight ?? (infinite ? 480 : undefined);
  const stickyHead = height !== undefined;
  const colCount = display.length + (selectable ? 1 : 0);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {searchable || toolbar || columnChooser ? (
        <div className="flex flex-wrap items-center gap-2">
          {searchable ? (
            <label className="flex h-9 min-w-56 flex-1 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm focus-within:border-accent sm:max-w-xs">
              <SearchIcon size={15} className="text-subtle" aria-hidden />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder={searchPlaceholder}
                aria-label={t("searchTable")}
                className="flex-1 bg-transparent outline-none placeholder:text-subtle"
              />
            </label>
          ) : null}
          {typeof toolbar === "function" ? toolbar(api) : toolbar}
          {columnChooser ? <ColumnChooser api={api} className={toolbar ? undefined : "ms-auto"} /> : null}
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface">
        <div
          ref={scrollRef}
          tabIndex={height !== undefined ? 0 : undefined}
          role={height !== undefined ? "region" : undefined}
          aria-label={height !== undefined ? t("tableRows") : undefined}
          className="overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          style={{ maxHeight: height }}
        >
          <table
            ref={tableRef}
            className="w-full border-separate border-spacing-0 text-sm"
            style={fixedLayout ? { tableLayout: "fixed", width: totalWidth, minWidth: "100%" } : undefined}
          >
            {fixedLayout && (
              <colgroup>
                {selectable && <col style={{ width: SELECT_W }} />}
                {display.map((c) => (
                  <col key={c.key} style={{ width: colWidth(c) }} />
                ))}
              </colgroup>
            )}
            <thead>
              <tr className="text-start">
                {selectable ? (
                  <th
                    className={cn("border-b border-border bg-surface px-4 py-3", (left.length || stickyHead) && "sticky z-[3]", stickyHead && "top-0")}
                    style={{ width: SELECT_W, insetInlineStart: left.length ? 0 : undefined }}
                  >
                    <Check
                      label={infinite ? t("selectAllLoaded") : t("selectPage")}
                      checked={allOnPage}
                      indeterminate={!allOnPage && someOnPage}
                      onChange={() =>
                        setSelected((s) => {
                          const n = new Set(s);
                          visibleIds.forEach((id) => (allOnPage ? n.delete(id) : n.add(id)));
                          return n;
                        })
                      }
                    />
                  </th>
                ) : null}
                {display.map((c) => {
                  const active = sort?.key === c.key;
                  const p = pinOf(c.key);
                  const resizable = c.resizable ?? resizableColumns;
                  const reorder = canReorder(c);
                  const label = labelOf(c);
                  const w = colWidth(c);
                  const group = display.filter((d) => pinOf(d.key) === p);
                  const gi = group.findIndex((d) => d.key === c.key);
                  return (
                    <th
                      key={c.key}
                      data-col={c.key}
                      scope="col"
                      draggable={reorder || undefined}
                      onDragStart={(e) => {
                        if ((e.target as HTMLElement).closest("[data-resize-handle]")) return e.preventDefault();
                        setDragKey(c.key);
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", c.key);
                      }}
                      onDragOver={(e) => {
                        if (!dragKey || dragKey === c.key || pinOf(dragKey) !== p || !reorder) return;
                        e.preventDefault();
                        const r = e.currentTarget.getBoundingClientRect();
                        const firstHalf = e.clientX < r.left + r.width / 2;
                        const side = firstHalf !== isRtl(e.currentTarget) ? "before" : "after";
                        if (dropAt?.key !== c.key || dropAt.side !== side) setDropAt({ key: c.key, side });
                      }}
                      onDragLeave={() => dropAt?.key === c.key && setDropAt(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragKey && dropAt) move(dragKey, dropAt.key, dropAt.side);
                        setDragKey(null);
                        setDropAt(null);
                      }}
                      onDragEnd={() => {
                        setDragKey(null);
                        setDropAt(null);
                      }}
                      style={{ width: fixedLayout ? undefined : (widthOf(c) ?? c.width), ...pinStyle(c) }}
                      aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                      className={cn(
                        "group/th relative border-b border-border bg-surface px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-wider text-subtle",
                        c.align === "right" && "text-end",
                        c.align === "center" && "text-center",
                        stickyHead && "sticky top-0",
                        p ? "z-[3]" : stickyHead ? "z-[2]" : undefined,
                        p && edgeShadow(c),
                        reorder && "cursor-grab active:cursor-grabbing",
                        dragKey === c.key && "opacity-50",
                      )}
                    >
                      <span className={cn("flex min-w-0 items-center gap-1.5", c.align === "right" && "justify-end", c.align === "center" && "justify-center")}>
                        {p && (c.lockPin ? <LockIcon size={11} aria-label={t("lockedColumn")} className="shrink-0" /> : <PinIcon size={11} aria-label={t((p === "left") !== rtl ? "pinnedLeft" : "pinnedRight")} className="shrink-0" />)}
                        {c.sortable ? (
                          <button type="button" onClick={() => cycleSort(c.key)} className={cn("inline-flex min-w-0 items-center gap-1 uppercase hover:text-foreground", active && "text-foreground")}>
                            <span className="truncate">{c.header}</span>
                            {active ? sort!.dir === "asc" ? <ChevronUpIcon size={12} aria-hidden /> : <ChevronDownIcon size={12} aria-hidden /> : <span aria-hidden className="flex flex-col opacity-40"><ChevronUpIcon size={9} /><ChevronDownIcon size={9} className="-mt-1" /></span>}
                          </button>
                        ) : (
                          <span className="truncate">{c.header}</span>
                        )}
                        {columnMenu && (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              aria-label={`${label} column options`}
                              className="ms-auto grid size-6 shrink-0 place-items-center rounded-md text-subtle opacity-0 outline-none transition-opacity hover:bg-surface-raised hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover/th:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100"
                            >
                              <MoreIcon size={14} aria-hidden />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-48 font-sans normal-case tracking-normal">
                              {c.sortable && (
                                <>
                                  <DropdownMenuItem onSelect={() => setSortTo(c.key, "asc")}>
                                    <ChevronUpIcon size={14} aria-hidden /> {t("sortAscending")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onSelect={() => setSortTo(c.key, "desc")}>
                                    <ChevronDownIcon size={14} aria-hidden /> {t("sortDescending")}
                                  </DropdownMenuItem>
                                  {active && <DropdownMenuItem onSelect={() => setSortTo(c.key, null)}>{t("clearSort")}</DropdownMenuItem>}
                                  <DropdownMenuSeparator />
                                </>
                              )}
                              {!c.lockPin && (
                                <>
                                  {p !== "left" && (
                                    <DropdownMenuItem onSelect={() => pin(c.key, "left")}>
                                      <PinIcon size={14} aria-hidden /> {rtl ? t("pinRight") : t("pinLeft")}
                                    </DropdownMenuItem>
                                  )}
                                  {p !== "right" && (
                                    <DropdownMenuItem onSelect={() => pin(c.key, "right")}>
                                      <PinIcon size={14} aria-hidden /> {rtl ? t("pinLeft") : t("pinRight")}
                                    </DropdownMenuItem>
                                  )}
                                  {p && <DropdownMenuItem onSelect={() => pin(c.key, "none")}>{t("unpin")}</DropdownMenuItem>}
                                </>
                              )}
                              {reorder && (
                                <>
                                  <DropdownMenuItem disabled={gi <= 0} onSelect={() => shift(c.key, -1)}>
                                    <ArrowLeftIcon size={14} aria-hidden /> {rtl ? t("moveRight") : t("moveLeft")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem disabled={gi >= group.length - 1} onSelect={() => shift(c.key, 1)}>
                                    <ArrowRightIcon size={14} aria-hidden /> {rtl ? t("moveLeft") : t("moveRight")}
                                  </DropdownMenuItem>
                                </>
                              )}
                              {resizable && state.widths?.[c.key] !== undefined && <DropdownMenuItem onSelect={() => resetWidth(c.key)}>{t("resetWidth")}</DropdownMenuItem>}
                              {c.hideable !== false && visibleCols.length > 1 && (
                                <DropdownMenuItem onSelect={() => hide(c.key)}>
                                  <EyeOffIcon size={14} aria-hidden /> {t("hideColumn")}
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onSelect={reset}>
                                <RefreshIcon size={14} aria-hidden /> Reset all columns
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </span>
                      {dropAt?.key === c.key && (
                        <span aria-hidden className={cn("pointer-events-none absolute inset-y-1 w-0.5 rounded-full bg-accent", dropAt.side === "before" ? "-inset-s-px" : "-inset-e-px")} />
                      )}
                      {resizable && (
                        <span
                          data-resize-handle
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={t("resize", { label })}
                          aria-valuenow={Math.round(w)}
                          aria-valuemin={c.minWidth ?? 60}
                          aria-valuemax={c.maxWidth ?? 800}
                          tabIndex={0}
                          draggable={false}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const startX = e.clientX;
                            const startW = w;
                            const rtl = isRtl(e.currentTarget);
                            const min = c.minWidth ?? 60;
                            const max = c.maxWidth ?? 800;
                            let last = startW;
                            const el = e.currentTarget;
                            el.setPointerCapture(e.pointerId);
                            const onMove = (ev: PointerEvent) => {
                              const dir = (p === "right" ? -1 : 1) * (rtl ? -1 : 1);
                              last = Math.min(max, Math.max(min, startW + (ev.clientX - startX) * dir));
                              setDragWidth({ key: c.key, w: last });
                            };
                            const onUp = () => {
                              el.removeEventListener("pointermove", onMove);
                              el.removeEventListener("pointerup", onUp);
                              el.removeEventListener("pointercancel", onUp);
                              setDragWidth(null);
                              if (last !== startW) commitWidth(c.key, last);
                            };
                            el.addEventListener("pointermove", onMove);
                            el.addEventListener("pointerup", onUp);
                            el.addEventListener("pointercancel", onUp);
                          }}
                          onDoubleClick={() => resetWidth(c.key)}
                          onKeyDown={(e) => {
                            const step = e.shiftKey ? 48 : 16;
                            const min = c.minWidth ?? 60;
                            const max = c.maxWidth ?? 800;
                            const intent = arrowIntent(e.key, e.currentTarget);
                            if (intent) {
                              // Towards the column's end edge widens it, in either direction.
                              e.preventDefault();
                              commitWidth(c.key, Math.min(max, Math.max(min, w + (intent === "next" ? step : -step))));
                            } else if (e.key === "Enter" || e.key === "Home") {
                              e.preventDefault();
                              resetWidth(c.key);
                            }
                          }}
                          className="absolute -inset-e-1.5 top-0 z-[4] flex h-full w-3 cursor-col-resize touch-none justify-center outline-none after:h-full after:w-px after:bg-transparent after:transition-colors hover:after:bg-accent focus-visible:after:w-0.5 focus-visible:after:bg-accent"
                        />
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visible.length ? (
                visible.map((row) => {
                  const id = getRowId(row);
                  const isSel = selected.has(id);
                  return (
                    <tr
                      key={id}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      tabIndex={onRowClick ? 0 : undefined}
                      onKeyDown={
                        onRowClick
                          ? (e) => {
                              if (e.key === "Enter" && e.target === e.currentTarget) {
                                e.preventDefault();
                                onRowClick(row);
                              }
                            }
                          : undefined
                      }
                      data-selected={isSel || undefined}
                      className={cn("group transition-colors hover:bg-surface-raised data-[selected]:bg-accent-soft/50", onRowClick && "cursor-pointer outline-none focus-visible:bg-surface-raised focus-visible:shadow-[inset_2px_0_0_var(--color-accent)]")}
                    >
                      {selectable ? (
                        <td className={cn("border-b border-border px-4 py-3", left.length > 0 && cn("sticky inset-s-0 z-[1]", pinnedCellBg))}>
                          <Check label={t("selectRow")} checked={isSel} onChange={() => toggle(id)} />
                        </td>
                      ) : null}
                      {display.map((c) => {
                        const p = pinOf(c.key);
                        return (
                          <td
                            key={c.key}
                            style={pinStyle(c)}
                            className={cn(
                              "border-b border-border px-4 py-3",
                              fixedLayout && "overflow-hidden text-ellipsis",
                              c.align === "right" && "text-end tabular-nums",
                              c.align === "center" && "text-center",
                              p && cn("z-[1]", pinnedCellBg, edgeShadow(c)),
                            )}
                          >
                            {c.cell ? c.cell(row) : String(value(row, c) ?? "")}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={colCount} className="px-4 py-12 text-center text-subtle">
                    {loading ? <InfiniteScrollLoader /> : emptyMessage}
                  </td>
                </tr>
              )}
              {infinite && visible.length > 0 && (
                <tr aria-hidden={!loading && !more ? true : undefined}>
                  <td colSpan={colCount} className="p-0">
                    <div ref={sentinelRef} className="h-px" />
                    {(loading || more) && (
                      <div className="sticky inset-s-0 flex justify-center py-3 text-xs text-subtle" style={{ width: scrollRef.current?.clientWidth }}>
                        {loading ? <InfiniteScrollLoader /> : null}
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selectable && selected.size > 0 ? (
          <div className="flex items-center gap-3 border-t border-border-strong bg-surface-overlay px-4 py-2.5 text-sm animate-[kn-slide-up_0.2s_var(--ease-kn-out)]">
            <span className="font-medium">{t("selectedCount", { n: selected.size })}</span>
            <button type="button" onClick={clear} className="text-xs text-subtle hover:text-foreground">
              Clear
            </button>
            <div className="ms-auto flex items-center gap-2">{bulkActions?.(selectedRows, clear)}</div>
          </div>
        ) : null}
      </div>

      {pagination === "pages" ? (
        <div className="flex items-center justify-between text-xs text-subtle">
          <span>{t("rowsShown", { shown: rows.length ? `${current * pageSize + 1}–${Math.min(rows.length, (current + 1) * pageSize)}` : 0, total: rows.length })}</span>
          <div className="flex items-center gap-1">
            <button type="button" aria-label={t("previousPage")} disabled={current === 0} onClick={() => setPage(current - 1)} className="flex size-8 items-center justify-center rounded-lg hover:bg-surface-raised disabled:opacity-30">
              <ChevronLeftIcon size={15} />
            </button>
            <span className="px-2 tabular-nums">
              {current + 1} / {pages}
            </span>
            <button type="button" aria-label={t("nextPage")} disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="flex size-8 items-center justify-center rounded-lg hover:bg-surface-raised disabled:opacity-30">
              <ChevronRightIcon size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-subtle">
          <span aria-live="polite">
            {server ? `${t("rowsLoaded", { n: visible.length })}${more ? "" : ` · ${t("allRowsLoaded")}`}` : t("rowsShown", { shown: visible.length, total: rows.length })}
          </span>
          {infinite && more && !loading && (
            <button
              type="button"
              onClick={() => (server ? void onLoadMore!() : setShown((s) => s + pageSize))}
              className="rounded-lg px-2 py-1 font-medium text-muted hover:bg-surface-raised hover:text-foreground"
            >
              {t("loadMore")}
            </button>
          )}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

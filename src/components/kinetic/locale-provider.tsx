"use client";

import * as React from "react";
import { Direction as DirectionPrimitive } from "radix-ui";
import type { Direction } from "@kineticui/core";

const DirectionContext = React.createContext<Direction | undefined>(undefined);

export type DirectionProviderProps = {
  /** "rtl" for Arabic, Hebrew, Persian and Urdu; "ltr" otherwise. */
  dir: Direction;
  children: React.ReactNode;
};

/**
 * Sets the reading direction for Kinetic UI and the Radix primitives under it. Use it when only part
 * of a page is right-to-left, or alongside `<html dir="rtl">` so arrow keys in Radix-based components
 * (Tabs, Slider, RadioGroup, menus) flip too. Portalled content (popovers, dialogs, tooltips) follows it.
 */
export function DirectionProvider({ dir, children }: DirectionProviderProps) {
  return (
    <DirectionContext.Provider value={dir}>
      <DirectionPrimitive.Provider dir={dir}>{children}</DirectionPrimitive.Provider>
    </DirectionContext.Provider>
  );
}

/**
 * The direction set by the nearest DirectionProvider, or undefined without one (content then
 * inherits the page's `dir`). Portalled content passes it on as its `dir` attribute.
 */
export function useDirectionContext(): Direction | undefined {
  return React.useContext(DirectionContext);
}

/**
 * Every string Kinetic UI shows or announces on its own. Values are plain strings, so a server layout
 * can pass them; `{name}` placeholders are filled in by `t()`.
 */
export const defaultMessages = {
  select: "Select…",
  search: "Search…",
  noResults: "No results.",
  clear: "Clear",
  clearSearch: "Clear search",
  close: "Close",
  dismiss: "Dismiss",
  notifications: "Notifications",
  loading: "Loading",
  cancel: "Cancel",
  confirm: "Confirm",
  copy: "Copy",
  copied: "Copied",
  next: "Next",
  previous: "Previous",
  back: "Back",
  done: "Done",
  increase: "Increase",
  decrease: "Decrease",
  showPassword: "Show password",
  hidePassword: "Hide password",
  addTag: "Add tag…",
  filter: "Filter",
  breadcrumb: "Breadcrumb",
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  pickDate: "Pick a date",
  pickDateTime: "Pick a date and time",
  selectDates: "Select dates",
  hours: "Hours",
  minutes: "Minutes",
  amPm: "AM or PM",
  carousel: "Carousel",
  slides: "Slides",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  goToSlide: "Go to slide {n}",
  commandPalette: "Command palette",
  commandPlaceholder: "Search or run a command…",
  chooseFiles: "Choose files",
  dropFiles: "Drop files here or click to browse",
  searchTable: "Search table",
  tableRows: "Table rows",
  selectRow: "Select row",
  selectPage: "Select page",
  selectAllLoaded: "Select all loaded rows",
  selectedCount: "{n} selected",
  rowsShown: "{shown} of {total}",
  rowsLoaded: "{n} loaded",
  allRowsLoaded: "all rows loaded",
  loadMore: "Load more",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  clearSort: "Clear sort",
  hideColumn: "Hide column",
  pinLeft: "Pin left",
  pinRight: "Pin right",
  unpin: "Unpin",
  pinnedLeft: "Pinned left",
  pinnedRight: "Pinned right",
  moveLeft: "Move left",
  moveRight: "Move right",
  resetWidth: "Reset width",
  resize: "Resize {label}",
  columns: "Columns",
  columnsReset: "Columns reset",
  lockedColumn: "Locked column",
  chooseColumns: "Choose columns",
  chooseColumnsHint: "Pick the columns to show and drag them into order.",
  shown: "Shown",
  hidden: "Hidden",
};

export type KineticMessages = typeof defaultMessages;
export type MessageKey = keyof KineticMessages;

/** Languages written right to left. */
const RTL_LANGS = new Set(["ar", "arc", "ckb", "dv", "fa", "he", "iw", "ku", "ps", "sd", "syr", "ug", "ur", "yi"]);

/** "rtl" for Arabic, Hebrew, Persian, Urdu and other right-to-left languages. */
export function localeDirection(locale: string): Direction {
  try {
    const info = (new Intl.Locale(locale) as Intl.Locale & { getTextInfo?: () => { direction: string }; textInfo?: { direction: string } });
    const d = info.getTextInfo?.().direction ?? info.textInfo?.direction;
    if (d === "rtl" || d === "ltr") return d;
  } catch {
    /* fall through to the language list */
  }
  return RTL_LANGS.has(locale.split(/[-_]/)[0]!.toLowerCase()) ? "rtl" : "ltr";
}

type LocaleValue = { locale: string; messages: KineticMessages; currency?: string; timeZone?: string };
const LocaleContext = React.createContext<LocaleValue | undefined>(undefined);

export type LocaleProviderProps = {
  /** BCP 47 tag, e.g. "en-US", "de-DE", "hi-IN", "ar-EG", "ja-JP". */
  locale: string;
  /**
   * Strings in this language. Missing keys fall back to English, so a partial set is fine.
   * Ready-made sets: `import { ar, de, hi, ja } from "@kineticui/ui/locales"`.
   */
  messages?: Partial<KineticMessages>;
  /** Overrides the direction inferred from `locale`. */
  dir?: Direction;
  /** Default currency for currency inputs and formatters, e.g. "EUR". */
  currency?: string;
  /** Time zone for formatted dates, e.g. "Asia/Kolkata". Defaults to the viewer's. */
  timeZone?: string;
  children: React.ReactNode;
};

/**
 * Language, formats and direction for every Kinetic UI component below it: built-in labels and
 * placeholders, number, currency and date formats, the first day of the week, 12/24-hour time, and
 * right-to-left layout for Arabic, Hebrew, Persian and Urdu.
 */
export function LocaleProvider({ locale, messages, dir, currency, timeZone, children }: LocaleProviderProps) {
  const value = React.useMemo<LocaleValue>(
    () => ({ locale, messages: messages ? { ...defaultMessages, ...messages } : defaultMessages, currency, timeZone }),
    [locale, messages, currency, timeZone],
  );
  return (
    <LocaleContext.Provider value={value}>
      <DirectionProvider dir={dir ?? localeDirection(locale)}>{children}</DirectionProvider>
    </LocaleContext.Provider>
  );
}

const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

export type LocaleApi = {
  locale: string;
  dir: Direction;
  messages: KineticMessages;
  /** A built-in string, with `{name}` placeholders filled from `vars`. */
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatCurrency: (value: number, currency?: string, options?: Intl.NumberFormatOptions) => string;
  formatDate: (date: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  /** 0 = Sunday … 6 = Saturday, from the locale's week data where the browser has it. */
  firstDayOfWeek: number;
  /** True when the locale writes times with AM/PM. */
  hour12: boolean;
  currency?: string;
  timeZone?: string;
};

/** Monday-first regions unless the locale's week data says otherwise. */
function weekStart(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const first = l.getWeekInfo?.().firstDay ?? l.weekInfo?.firstDay;
    if (first) return first % 7;
  } catch {
    /* use the region table */
  }
  const region = (locale.split(/[-_]/)[1] ?? "").toUpperCase();
  const sunday = ["US", "CA", "MX", "BR", "JP", "KR", "TW", "HK", "IN", "IL", "PH", "ZA", "AU", "SA", "PK", "BD", ""];
  const saturday = ["EG", "AE", "QA", "KW", "BH", "OM", "JO", "DZ", "LY", "SY", "IQ", "IR", "AF"];
  return saturday.includes(region) ? 6 : sunday.includes(region) ? 0 : 1;
}

/**
 * The current locale and helpers. Without a LocaleProvider it is English (en-US), left to right,
 * so components render the same on the server and in the browser.
 */
export function useLocale(): LocaleApi {
  const ctx = React.useContext(LocaleContext);
  const dirCtx = React.useContext(DirectionContext);
  return React.useMemo(() => {
    const locale = ctx?.locale ?? "en-US";
    const messages = ctx?.messages ?? defaultMessages;
    const timeZone = ctx?.timeZone;
    return {
      locale,
      dir: dirCtx ?? (ctx ? localeDirection(locale) : "ltr"),
      messages,
      t: (key, vars) => fill(messages[key] ?? defaultMessages[key], vars),
      formatNumber: (value, options) => new Intl.NumberFormat(locale, options).format(value),
      formatCurrency: (value, currency, options) =>
        new Intl.NumberFormat(locale, { style: "currency", currency: currency ?? ctx?.currency ?? "USD", ...options }).format(value),
      formatDate: (date, options) => new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(date),
      firstDayOfWeek: weekStart(locale),
      hour12: new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 ?? false,
      currency: ctx?.currency,
      timeZone,
    };
  }, [ctx, dirCtx]);
}

/* The page's direction (<html dir>), kept current if the app switches it. */
function subscribePageDir(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
  return () => mo.disconnect();
}
const pageDir = (): Direction => (document.documentElement.dir === "rtl" ? "rtl" : "ltr");
const serverDir = (): Direction => "ltr";

/**
 * The direction for a Radix-based component: the nearest DirectionProvider, else the page's
 * `<html dir>`. Radix stamps an explicit dir attribute and defaults it to "ltr", which would undo
 * `<html dir="rtl">` in apps without a provider; passing this as `dir` avoids that.
 */
export function useResolvedDirection(): Direction {
  const ctx = React.useContext(DirectionContext);
  const page = React.useSyncExternalStore(subscribePageDir, pageDir, serverDir);
  return ctx ?? page;
}

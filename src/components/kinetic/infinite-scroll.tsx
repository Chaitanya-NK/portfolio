"use client";

import * as React from "react";
import { cn } from "@kineticui/core";

export type UseInfiniteScrollOptions = {
  /** Called when the sentinel nears the viewport. Return a promise to block repeat calls until it settles. */
  onLoadMore: () => void | Promise<unknown>;
  /** False once there's nothing left to load. */
  hasMore: boolean;
  /** Set while a page is loading (when you track loading yourself). */
  loading?: boolean;
  /** Scrolling element to watch. Defaults to the viewport. */
  root?: React.RefObject<Element | null>;
  /** How early to start loading, as a CSS margin. Default "320px". */
  rootMargin?: string;
  disabled?: boolean;
};

/**
 * Infinite scrolling with one IntersectionObserver. Put the returned ref on an element after your
 * last item; when it comes within `rootMargin` of the viewport, `onLoadMore` runs.
 */
export function useInfiniteScroll({ onLoadMore, hasMore, loading, root, rootMargin = "320px", disabled }: UseInfiniteScrollOptions) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<unknown>(null);
  const [node, setNode] = React.useState<Element | null>(null);
  const live = React.useRef({ onLoadMore, hasMore, loading, busy });
  live.current = { onLoadMore, hasMore, loading, busy };

  const load = React.useCallback(async () => {
    const { onLoadMore: fn, hasMore: more, loading: isLoading, busy: isBusy } = live.current;
    if (!more || isLoading || isBusy) return;
    setError(null);
    const result = fn();
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setBusy(true);
      try {
        await result;
      } catch (e) {
        setError(e);
      } finally {
        setBusy(false);
      }
    }
  }, []);

  React.useEffect(() => {
    if (!node || disabled || !hasMore || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && load(), {
      root: root?.current ?? null,
      rootMargin,
    });
    io.observe(node);
    return () => io.disconnect();
    // Re-observe after each load so a sentinel that is still visible fires again.
  }, [node, disabled, hasMore, rootMargin, root, load, busy, loading]);

  return { sentinelRef: setNode, loading: !!loading || busy, error, loadMore: load, retry: load };
}

export type InfiniteScrollProps = UseInfiniteScrollOptions & {
  children: React.ReactNode;
  /** Shown while loading. */
  loader?: React.ReactNode;
  /** Shown when hasMore is false. */
  end?: React.ReactNode;
  /** Shown when onLoadMore rejects; receives a retry function. */
  errorFallback?: (retry: () => void) => React.ReactNode;
  className?: string;
};

/**
 * Wraps any list and loads more as you scroll. A "Load more" button stays available for keyboard
 * and screen-reader users, and loading state is announced.
 */
export function InfiniteScroll({ children, loader, end, errorFallback, className, ...options }: InfiniteScrollProps) {
  const { sentinelRef, loading, error, loadMore, retry } = useInfiniteScroll(options);
  return (
    <div className={className}>
      {children}
      <div ref={sentinelRef} aria-hidden className="h-px" />
      <div className="flex justify-center py-4 text-sm text-subtle" aria-live="polite">
        {error ? (
          errorFallback ? errorFallback(retry) : (
            <span className="flex items-center gap-2">
              Couldn&apos;t load more.
              <button type="button" onClick={retry} className="font-medium text-accent underline-offset-2 hover:underline">
                Try again
              </button>
            </span>
          )
        ) : loading ? (
          (loader ?? <InfiniteScrollLoader />)
        ) : options.hasMore ? (
          <button type="button" onClick={loadMore} className={cn("sr-only rounded-lg px-3 py-1.5 font-medium text-muted focus:not-sr-only focus:bg-surface-raised")}>
            Load more
          </button>
        ) : (
          end ?? null
        )}
      </div>
    </div>
  );
}

/** The default loading row: three pulsing dots with a label for screen readers. */
export function InfiniteScrollLoader({ label = "Loading more" }: { label?: string }) {
  return (
    <span className="flex items-center gap-2" role="status">
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-pulse rounded-full bg-subtle" style={{ animationDelay: `${i * 150}ms` }} />
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}


"use client";

import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Page, Pharmacy } from "@/domain/pharmacy";
import { PharmacyList } from "./pharmacy-list";
import { Button } from "./ui/button";

/** Batches that load by themselves while scrolling; after that a button asks, so the footer (data attribution) stays reachable. */
const AUTO_BATCHES = 4;

/**
 * The A-Z list that grows while you scroll: when the end gets within ~one screen the next 30 are appended in place.
 * After a few automatic batches a "Show more" button takes over, so the footer can still be reached. The numbered page links stay in the HTML (inside <noscript> on the
 * server) for search engines and for browsers without JavaScript.
 */
export function AreaMoreList({ areaSlug, initial }: { areaSlug: string; initial: Page<Pharmacy> }) {
  const [items, setItems] = useState(initial.items);
  const [page, setPage] = useState(initial.page);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const firstShown = (initial.page - 1) * initial.pageSize;
  const shown = firstShown + items.length;
  const hasMore = shown < initial.total;

  const autoCount = useRef(0);
  const busy = useRef(false);
  const pageRef = useRef(page);
  pageRef.current = page;
  const sentinel = useRef<HTMLDivElement>(null);

  const more = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/areas/${areaSlug}/pharmacies?page=${pageRef.current + 1}`);
      if (!res.ok) throw new Error(String(res.status));
      const next = (await res.json()) as Page<Pharmacy>;
      setItems((cur) => [...cur, ...next.items]);
      setPage((p) => p + 1);
    } catch {
      setError(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [areaSlug]);

  // Load the next batch when the end of the list comes within about one screen (a bit before the user gets there).
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || error || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && autoCount.current < AUTO_BATCHES && !busy.current) {
          autoCount.current += 1;
          void more();
        }
      },
      { rootMargin: "0px 0px 900px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, error, more, items.length]);

  return (
    <div>
      <PharmacyList columns items={items.map((pharmacy) => ({ pharmacy }))} />
      <div ref={sentinel} aria-hidden="true" />
      <div className="mt-8 flex flex-col items-center gap-3">
        <div className="h-1.5 w-56 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Pharmacies shown" aria-valuemin={0} aria-valuemax={initial.total} aria-valuenow={shown}>
          <div className="h-full rounded-full bg-primary/70" style={{ width: `${(shown / initial.total) * 100}%` }} />
        </div>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          Showing {shown.toLocaleString("en-GB")} of {initial.total.toLocaleString("en-GB")}
        </p>
        {error && <p className="text-sm text-warning">Couldn&apos;t load more. Try again.</p>}
        {hasMore && (autoCount.current >= AUTO_BATCHES || error || loading) && (
          <Button type="button" variant="outline" size="lg" disabled={loading} onClick={more}>
            {loading && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
            {loading ? "Loading…" : "Show more pharmacies"}
          </Button>
        )}
      </div>
    </div>
  );
}

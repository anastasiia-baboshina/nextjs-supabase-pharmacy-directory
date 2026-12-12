"use client";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import type { Page, Pharmacy } from "@/domain/pharmacy";
import { PharmacyList } from "./pharmacy-list";
import { Button } from "./ui/button";

/**
 * The A-Z list with a "Show more" button instead of page buttons: the next 30 are appended in place, so people keep
 * their position and can still reach the footer. The numbered page links stay in the HTML (inside <noscript> on the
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

  async function more() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/areas/${areaSlug}/pharmacies?page=${page + 1}`);
      if (!res.ok) throw new Error(String(res.status));
      const next = (await res.json()) as Page<Pharmacy>;
      setItems((cur) => [...cur, ...next.items]);
      setPage(page + 1);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PharmacyList columns items={items.map((pharmacy) => ({ pharmacy }))} />
      <div className="mt-8 flex flex-col items-center gap-3">
        <div className="h-1.5 w-56 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Pharmacies shown" aria-valuemin={0} aria-valuemax={initial.total} aria-valuenow={shown}>
          <div className="h-full rounded-full bg-primary/70" style={{ width: `${(shown / initial.total) * 100}%` }} />
        </div>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          Showing {shown.toLocaleString("en-GB")} of {initial.total.toLocaleString("en-GB")}
        </p>
        {error && <p className="text-sm text-warning">Couldn&apos;t load more. Try again.</p>}
        {hasMore && (
          <Button type="button" variant="outline" size="lg" disabled={loading} onClick={more}>
            {loading && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
            {loading ? "Loading…" : "Show more pharmacies"}
          </Button>
        )}
      </div>
    </div>
  );
}

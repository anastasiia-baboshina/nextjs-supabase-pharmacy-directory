"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-slate-600">The problem has been reported. Please try again.</p>
      <button onClick={reset} className="mt-6 rounded-md bg-brand-600 px-4 py-2 text-white">
        Try again
      </button>
    </div>
  );
}

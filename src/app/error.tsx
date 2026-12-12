"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <StatusMessage title="Something went wrong" action={<Button onClick={reset}>Try again</Button>}>
      The error has been reported. Try again, or come back in a few minutes.
    </StatusMessage>
  );
}

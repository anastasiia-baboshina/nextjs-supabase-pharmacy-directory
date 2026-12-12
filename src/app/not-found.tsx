import Link from "next/link";
import { StatusMessage } from "@/components/ui/status-message";

export default function NotFound() {
  return (
    <StatusMessage
      title="Page not found"
      action={
        <Link href="/" className="text-brand-text underline">
          Back to search
        </Link>
      }
    >
      We couldn&apos;t find what you were looking for.
    </StatusMessage>
  );
}

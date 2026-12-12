import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";

export default function NotFound() {
  return (
    <StatusMessage
      title="Page not found"
      action={
        <Link href="/" className={buttonVariants()}>
          Search for a pharmacy
        </Link>
      }
    >
      This page doesn&apos;t exist or the pharmacy has been removed from the NHS list.
    </StatusMessage>
  );
}

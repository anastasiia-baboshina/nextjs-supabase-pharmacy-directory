import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-600">We couldn&apos;t find what you were looking for.</p>
      <Link href="/" className="mt-6 inline-block text-brand-700 underline">
        Back to search
      </Link>
    </div>
  );
}

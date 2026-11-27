import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | packing-app",
  robots: "noindex, follow",
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="text-sm text-muted-foreground">404</p>
        <h1 className="text-3xl font-semibold mt-2">Page not found</h1>
        <p className="text-muted-foreground mt-3">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/container-load-calculator"
          className="inline-flex mt-6 rounded-lg bg-primary text-primary-foreground px-5 py-2.5 font-medium"
        >
          Open the calculator
        </Link>
      </div>
    </main>
  );
}

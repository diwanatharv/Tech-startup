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
        <p className="text-[12.5px] font-semibold text-lilac">404</p>
        <h1 className="text-[24px] font-bold text-milk mt-2">Page not found</h1>
        <p className="text-[13.5px] font-medium text-lilac mt-3">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/container-load-calculator"
          className="inline-flex items-center justify-center mt-6 h-[42px] min-w-[208px] px-6 rounded-chip bg-lime text-on-accent font-bold text-[14px] hover:bg-lime-press press"
        >
          Open the calculator
        </Link>
      </div>
    </main>
  );
}

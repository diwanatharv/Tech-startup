import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold">packing-app</h1>
      <p className="text-muted-foreground max-w-md text-center">
        Free packing and load optimization calculators. No signup. 3D preview.
      </p>
      <Link
        href="/container-load-calculator"
        className="rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 transition-colors"
      >
        Container load calculator &rarr;
      </Link>
    </main>
  );
}

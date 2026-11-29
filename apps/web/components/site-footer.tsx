import Link from "next/link";
import { Brand } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-surface">
      <div className="max-w-[1440px] mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Brand />
          <p className="mt-3 text-[12.5px] font-medium leading-relaxed text-lilac-text max-w-sm">
            See exactly what fits. Free load planner for containers, trucks and
            pallets. Built for freight forwarders, exporters and warehouse teams.
          </p>
        </div>
        <div>
          <div className="section-label">Calculators</div>
          <ul className="mt-3 space-y-2 text-[12.5px] font-semibold">
            <li>
              <Link
                href="/container-load-calculator"
                className="text-lilac hover:text-milk"
              >
                Container
              </Link>
            </li>
            <li>
              <Link
                href="/truck-load-calculator"
                className="text-lilac hover:text-milk"
              >
                Truck
              </Link>
            </li>
            <li>
              <Link
                href="/pallet-calculator"
                className="text-lilac hover:text-milk"
              >
                Pallet
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="section-label">Loadplot</div>
          <ul className="mt-3 space-y-2 text-[12.5px] font-semibold">
            <li>
              <span className="text-lilac-text font-medium">Pricing, soon</span>
            </li>
            <li>
              <span className="text-lilac-text font-medium">API, soon</span>
            </li>
            <li>
              <span className="text-lilac-text font-medium">Contact</span>
            </li>
          </ul>
        </div>
      </div>
      <div>
        <div className="max-w-[1440px] mx-auto px-4 pb-6 text-[11.5px] font-medium text-lilac-text flex items-center justify-between">
          <span>© {new Date().getFullYear()} Loadplot</span>
          <span>No sign-up. Calculated in your browser.</span>
        </div>
      </div>
    </footer>
  );
}

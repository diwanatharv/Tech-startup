import Link from "next/link";
import { Brand } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-steel-200 mt-20 bg-paper">
      <div className="max-w-[1440px] mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Brand />
          <p className="mt-3 text-sm text-steel-500 max-w-sm">
            See exactly what fits. Free load planner for containers, trucks and
            pallets. Built for freight forwarders, exporters and warehouse teams.
          </p>
        </div>
        <div>
          <div className="section-label">Calculators</div>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/container-load-calculator"
                className="text-steel-700 hover:text-ink"
              >
                Container
              </Link>
            </li>
            <li>
              <Link
                href="/truck-load-calculator"
                className="text-steel-700 hover:text-ink"
              >
                Truck
              </Link>
            </li>
            <li>
              <Link
                href="/pallet-calculator"
                className="text-steel-700 hover:text-ink"
              >
                Pallet
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="section-label">Loadplot</div>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <span className="text-steel-500">Pricing · soon</span>
            </li>
            <li>
              <span className="text-steel-500">API · soon</span>
            </li>
            <li>
              <span className="text-steel-500">Contact</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-steel-200">
        <div className="max-w-[1440px] mx-auto px-4 py-4 text-xs text-steel-500 flex items-center justify-between">
          <span>© {new Date().getFullYear()} Loadplot</span>
          <span>No sign-up. Calculated in your browser.</span>
        </div>
      </div>
    </footer>
  );
}

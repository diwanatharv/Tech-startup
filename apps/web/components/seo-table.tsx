import type { ContainerType } from "@packing-app/types";
import { CONTAINER_ORDER, CONTAINER_PRESETS } from "@/lib/containers";
import { strings } from "@/lib/strings";

// Server component. Pre-rendered static reference rows. No JS at runtime.
// 40 rows: 8 common carton sizes × 5 container presets.

const COMMON_CARTONS: Array<{ label: string; l: number; w: number; h: number }> = [
  { label: "Small", l: 20, w: 15, h: 10 },
  { label: "Medium", l: 30, w: 20, h: 15 },
  { label: "Standard", l: 40, w: 30, h: 25 },
  { label: "Shoe box", l: 35, w: 20, h: 13 },
  { label: "Wine", l: 36, w: 28, h: 32 },
  { label: "Heavy-duty", l: 60, w: 40, h: 40 },
  { label: "Moving", l: 46, w: 46, h: 46 },
  { label: "Pallet-friendly", l: 80, w: 60, h: 50 },
];

function fitEstimate(
  carton: { l: number; w: number; h: number },
  container: { l: number; w: number; h: number },
): number {
  // Volume-based upper bound. Exact packing is computed by the API.
  const containerVol = container.l * container.w * container.h;
  const cartonVol = carton.l * carton.w * carton.h;
  if (cartonVol === 0) return 0;
  return Math.floor(containerVol / cartonVol);
}

export function SeoTable() {
  return (
    <section className="max-w-[1440px] mx-auto px-4 py-16">
      <h2 className="text-2xl font-semibold mb-2">
        How many boxes fit in a container?
      </h2>
      <p className="text-muted-foreground mb-6 text-sm">
        Volume-based <b>upper bound</b> for common carton sizes — a perfect theoretical
        pack. Real loads usually fit 10–30&nbsp;% fewer boxes. Enter your exact box
        above for a true 3D load plan.
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-1">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Carton (cm)</th>
              {CONTAINER_ORDER.map((key) => (
                <th key={key} className="text-right px-4 py-3 font-medium">
                  {strings.container[key as ContainerType]}
                  <span className="block text-[10px] font-normal text-muted-foreground">
                    max (volume)
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMMON_CARTONS.map((carton) => (
              <tr key={carton.label} className="border-t border-border">
                <td className="px-4 py-3">
                  <div className="font-medium">{carton.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {carton.l} × {carton.w} × {carton.h}
                  </div>
                </td>
                {CONTAINER_ORDER.map((key) => {
                  const estimate = fitEstimate(carton, CONTAINER_PRESETS[key]);
                  return (
                    <td key={key} className="text-right px-4 py-3 tabular-nums">
                      {estimate.toLocaleString()}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

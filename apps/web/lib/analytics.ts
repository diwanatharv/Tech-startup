import type { ContainerType } from "@packing-app/types";

type Plausible = (event: string, options?: { props?: Record<string, string | number> }) => void;

declare global {
  interface Window {
    plausible?: Plausible;
  }
}

function send(event: string, props?: Record<string, string | number>): void {
  if (typeof window === "undefined") return;
  window.plausible?.(event, props ? { props } : undefined);
}

function bucketItems(
  count: number,
): "1-10" | "11-100" | "101-500" | "501-5000" | "5001-100000" {
  if (count <= 10) return "1-10";
  if (count <= 100) return "11-100";
  if (count <= 500) return "101-500";
  if (count <= 5000) return "501-5000";
  return "5001-100000";
}

export const analytics = {
  calculate(args: { container: ContainerType; items: number; units: "cm" | "in" }): void {
    send("pack.calculate", {
      container_type: args.container,
      items_bucket: bucketItems(args.items),
      units: args.units,
    });
  },
  shareClicked(): void {
    send("pack.share_clicked");
  },
  waitlistSubmit(): void {
    send("pack.waitlist_submit");
  },
  unitToggle(to: "cm" | "in"): void {
    send("pack.unit_toggle", { to });
  },
};

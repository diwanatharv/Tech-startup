import type { Metadata } from "next";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Design · Loadplot",
  robots: "noindex, follow",
};

export default function DesignPage() {
  return (
    <main className="max-w-[1100px] mx-auto px-4 py-10 space-y-16">
      <header>
        <div className="section-label">Design system</div>
        <h1 className="font-display font-extrabold text-32 mt-2">
          Loadplot tokens &amp; components
        </h1>
        <p className="text-steel-700 mt-2 max-w-2xl">
          Every colour, type size and primitive. Designers and engineers cross-check
          against this page. Tokens are CSS variables (see <code>globals.css</code>);
          Tailwind utilities under the same names.
        </p>
      </header>

      <Section title="Brand">
        <div className="flex flex-wrap items-center gap-10">
          <Brand variant="lockup" />
          <Brand variant="mark" />
          <div className="bg-stage rounded-lg px-4 py-3">
            <Brand variant="lockup" tone="white" />
          </div>
        </div>
      </Section>

      <Section title="Colour · pages">
        <SwatchRow
          items={[
            ["paper", "#F4F2EE"],
            ["surface", "#FFFFFF"],
            ["ink", "#0E1116"],
            ["steel-700", "#2B3440"],
            ["steel-500", "#5B6675"],
            ["steel-300", "#A9B2BE"],
            ["steel-200", "#D3D9E0"],
            ["steel-100", "#EBEEF2"],
          ]}
        />
      </Section>

      <Section title="Colour · brand">
        <SwatchRow
          items={[
            ["orange-600", "#E8590C"],
            ["orange-700", "#C2410C"],
            ["orange-800", "#9A3412"],
            ["select", "#2F81F7"],
            ["success-text", "#1A7F37"],
            ["warning-text", "#8A5A00"],
            ["danger", "#CF222E"],
          ]}
        />
      </Section>

      <Section title="Colour · 3D stage" dark>
        <SwatchRow
          dark
          items={[
            ["stage", "#12161C"],
            ["stage-floor", "#1B222B"],
            ["stage-grid", "#2B3440"],
            ["stage-raised", "#1B212A"],
            ["stage-line", "#323C49"],
            ["stage-text", "#E6EAF0"],
            ["stage-muted", "#8B95A3"],
          ]}
        />
      </Section>

      <Section title="Typography">
        <div className="space-y-4">
          <div className="font-display font-extrabold text-48" style={{ lineHeight: 1 }}>
            Display 48 · Archivo 800
          </div>
          <div className="font-display font-bold text-32">Display 32</div>
          <div className="font-sans text-20">Body 20 · Plex Sans 400</div>
          <div className="font-sans text-16">Body 16 · Plex Sans 400</div>
          <div className="font-sans text-14 text-steel-500">
            Secondary 14 · Plex Sans 500
          </div>
          <div className="section-label">Section label 12 · Plex Sans 600</div>
          <div className="font-mono tabular text-16">
            Mono tabular · 12.03 × 2.35 × 2.69 m · 87.3 %
          </div>
        </div>
      </Section>

      <Section title="Components">
        <div className="grid gap-8 md:grid-cols-2">
          <Card>
            <div className="space-y-3">
              <Label>Buttons</Label>
              <div className="flex flex-wrap gap-2">
                <Button>Primary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
              </div>
            </div>
          </Card>
          <Card>
            <div className="space-y-3">
              <Label htmlFor="d-input">Input</Label>
              <Input id="d-input" placeholder="40 × 30 × 20 cm" />
              <p className="text-xs text-steel-500">
                Supports paste of &quot;40x30x20&quot;.
              </p>
            </div>
          </Card>
          <Card>
            <div className="space-y-2">
              <Label>Chips</Label>
              <div className="flex flex-wrap gap-1.5">
                <span className="h-7 px-2.5 rounded-chip bg-steel-100 text-ink text-xs inline-flex items-center">
                  Default chip
                </span>
                <span className="h-7 px-2.5 rounded-chip border border-steel-200 bg-surface text-steel-500 text-xs inline-flex items-center">
                  Outline chip
                </span>
                <span className="h-7 px-2.5 rounded-chip bg-orange-700 text-white text-xs inline-flex items-center">
                  Pro
                </span>
              </div>
            </div>
          </Card>
          <Card>
            <div className="space-y-2">
              <Label>Fill bar</Label>
              <div className="h-2 w-full rounded-full bg-steel-100 overflow-hidden">
                <div className="h-full w-[87%] rounded-full bg-success" />
              </div>
              <p className="text-xs text-steel-500">87 % volume used</p>
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Stage HUD" dark>
        <div className="bg-stage rounded-lg border border-stage-line p-6 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-stage-text text-[12px] inline-flex items-center">
              <span className="font-mono tabular mr-1">120/140</span> fit
            </span>
            <span className="h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-success-stage text-[12px] inline-flex items-center">
              Vol <span className="font-mono tabular ml-1 text-stage-text">87 %</span>
            </span>
            <span className="h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-warning-stage text-[12px] inline-flex items-center">
              <span className="font-mono tabular text-stage-text mr-1">20</span>
              left out
            </span>
          </div>
        </div>
      </Section>
    </main>
  );
}

function Section({
  title,
  children,
  dark,
}: {
  title: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <section>
      <div className="section-label mb-4">{title}</div>
      <div
        className={
          dark
            ? "rounded-lg border border-stage-line bg-stage p-6 text-stage-text"
            : ""
        }
      >
        {children}
      </div>
    </section>
  );
}

function SwatchRow({
  items,
  dark,
}: {
  items: Array<[string, string]>;
  dark?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {items.map(([name, hex]) => (
        <div
          key={name}
          className={
            dark
              ? "rounded-md border border-stage-line overflow-hidden"
              : "rounded-md border border-steel-200 overflow-hidden"
          }
        >
          <div className="h-14" style={{ background: hex }} />
          <div
            className={
              dark
                ? "px-3 py-2 bg-stage-raised"
                : "px-3 py-2 bg-surface"
            }
          >
            <div className="text-xs font-medium">{name}</div>
            <div
              className={
                dark
                  ? "text-[10px] font-mono text-stage-muted"
                  : "text-[10px] font-mono text-steel-500"
              }
            >
              {hex}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

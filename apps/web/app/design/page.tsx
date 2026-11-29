import type { Metadata } from "next";
import { Brand } from "@/components/brand";
import { KeycapSwatch } from "@/components/keycap-swatch";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TOKENS } from "@/lib/theme-tokens";

export const metadata: Metadata = {
  title: "Design · Loadplot",
  robots: "noindex, follow",
};

export default function DesignPage() {
  return (
    <main className="max-w-[1100px] mx-auto px-4 py-10 space-y-14">
      <header>
        <div className="text-[12.5px] font-semibold text-lilac">Design system</div>
        <h1 className="font-bold text-32 mt-2 text-milk">Loadplot tokens and components</h1>
        <p className="text-[13.5px] font-medium text-lilac mt-2 max-w-2xl leading-relaxed">
          Light lavender ground, white cards, plum ink, lilac for navigation and
          secondary text, one lime for on and the main action. Surfaces separate by
          tone, not borders. The 3D stage stays dark. Tokens are CSS variables in <code>globals.css</code>, with
          Tailwind utilities under the same names.
        </p>
      </header>

      <Section title="Brand">
        <div className="flex flex-wrap items-center gap-10">
          <Brand variant="lockup" />
          <Brand variant="mark" />
          <Brand variant="mark" size={84} />
        </div>
      </Section>

      <Section title="Surfaces">
        <SwatchRow
          items={[
            ["plum", TOKENS.plum],
            ["plum2", TOKENS.plum2],
            ["plum3", TOKENS.plum3],
            ["control", TOKENS.control],
            ["control-selected", TOKENS.control_selected],
          ]}
        />
      </Section>

      <Section title="Text and accents">
        <SwatchRow
          items={[
            ["milk", TOKENS.milk],
            ["lilac", TOKENS.lilac],
            ["lilac-text", TOKENS.lilac_text],
            ["muted-text", TOKENS.muted_text],
            ["lime", TOKENS.lime],
            ["on-accent", TOKENS.on_accent],
            ["warning", TOKENS.warning],
            ["danger", TOKENS.danger],
          ]}
        />
      </Section>

      <Section title="Typography">
        <div className="space-y-4 text-milk">
          <div className="font-bold text-48">Display 48, bold</div>
          <div className="font-bold text-[24px]">Page title 24, bold</div>
          <div className="font-bold text-[15px]">Card emphasis 15, bold</div>
          <div className="font-bold text-[13.5px]">Row title 13.5, bold</div>
          <div className="font-semibold text-[13.5px]">Label 13.5, semibold</div>
          <div className="font-medium text-[12.5px] text-lilac">Body 12.5, medium, lilac</div>
          <div className="font-medium text-[11.5px] text-lilac-text">Caption 11.5, medium</div>
          <div className="font-mono text-16">Tabular figures · 12.03 × 2.35 × 2.69 m · 87.3 %</div>
        </div>
      </Section>

      <Section title="Components">
        <div className="grid gap-[18px] md:grid-cols-2">
          <Card className="space-y-3">
            <div className="section-label">Buttons</div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="lg">Open the calculator</Button>
              <Button variant="outline" size="sm">Choose file…</Button>
              <Button variant="ghost" size="sm">Settings</Button>
            </div>
          </Card>
          <Card className="space-y-3">
            <Label htmlFor="d-input">Box size</Label>
            <Input id="d-input" placeholder="40 × 30 × 20 cm" />
            <p className="text-[12px] font-medium text-lilac">Paste 40x30x20 to fill all three.</p>
          </Card>
          <Card className="space-y-3">
            <div className="section-label">Keys</div>
            <div className="flex flex-wrap gap-1.5">
              <span className="key h-7 px-2.5 rounded-md bg-lilac-fill text-on-accent text-[11.5px] font-semibold inline-flex items-center">
                All
              </span>
              <span className="key h-7 px-2.5 rounded-md bg-control text-lilac text-[11.5px] font-semibold inline-flex items-center">
                Containers
              </span>
              <span className="key h-7 px-2.5 rounded-md bg-control text-lilac text-[11.5px] font-semibold inline-flex items-center">
                Trucks
              </span>
            </div>
          </Card>
          <Card className="space-y-3">
            <div className="section-label">Fill bar</div>
            <div className="h-2.5 w-full rounded-chip bg-plum3 overflow-hidden">
              <div className="h-full w-[87%] rounded-chip bg-lime" />
            </div>
            <p className="text-[12px] font-medium text-lilac">87 % volume used</p>
          </Card>
          <Card className="space-y-3">
            <div className="section-label">Item keycaps</div>
            <div className="flex gap-3">
              {/* Item colours are data, not chrome. */}
              <KeycapSwatch colour="#56B4E9" size={26} />
              <KeycapSwatch colour="#009E73" size={26} />
              <KeycapSwatch colour="#F0E442" size={26} />
              <KeycapSwatch colour="#D55E00" size={26} />
              <KeycapSwatch colour="#CC79A7" size={26} />
            </div>
          </Card>
          <Card className="space-y-3">
            <div className="section-label">Stage chips</div>
            <div className="flex flex-wrap gap-1.5 rounded-[14px] bg-paper p-3">
              <span className="h-7 px-3 rounded-chip bg-stage-raised text-stage-text text-[12px] font-semibold inline-flex items-center">
                <span className="font-mono mr-1">120/140</span> fit
              </span>
              <span className="h-7 px-3 rounded-chip bg-stage-raised text-success-stage text-[12px] font-semibold inline-flex items-center">
                Vol <span className="font-mono ml-1 text-stage-text">87 %</span>
              </span>
              <span className="h-7 px-3 rounded-chip bg-stage-raised text-warning-stage text-[12px] font-semibold inline-flex items-center">
                <span className="font-mono text-stage-text mr-1">20</span>
                left out
              </span>
            </div>
          </Card>
        </div>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[24px] font-bold text-milk mb-4">{title}</h2>
      {children}
    </section>
  );
}

function SwatchRow({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {items.map(([name, hex]) => (
        <div key={name} className="rounded-xl bg-surface overflow-hidden">
          <div className="h-14" style={{ background: hex }} />
          <div className="px-4 py-3">
            <div className="text-[13.5px] font-bold text-milk">{name}</div>
            <div className="text-[11.5px] font-medium font-mono text-lilac-text">{hex}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

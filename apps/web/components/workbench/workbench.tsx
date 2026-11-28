"use client";

/**
 * Loadplot Workbench — shared shell for every calculator (container, truck,
 * pallet, custom). Owns the layout grid, mobile bottom sheet, and command
 * palette plumbing. The per-calculator views pass in their own manifest,
 * stage and result blocks; nothing in this file knows what a "container" or
 * a "pallet" is.
 */

import { useState, type ReactNode } from "react";
import { BottomSheet, type Snap } from "@/components/bottom-sheet";
import { CommandPalette, type Command } from "@/components/command-palette";

export interface WorkbenchProps {
  /** Left-column panel on desktop; drives the bottom sheet on mobile. */
  manifest: ReactNode;
  /** Centre stage (3D viewer + HUD + toolbar). */
  stage: ReactNode;
  /** Beneath the stage — result readout, download / share chrome. */
  result?: ReactNode;
  /** After the result — e.g. "Load these pallets into a truck" button. */
  footer?: ReactNode;
  /** Command palette entries. Cmd/Ctrl+K opens the palette. */
  commands: Command[];
  /** When the palette must open programmatically (e.g. from a toolbar). */
  paletteOpen?: boolean;
  onPaletteOpenChange?: (open: boolean) => void;
}

export function Workbench({
  manifest,
  stage,
  result,
  footer,
  commands,
  paletteOpen,
  onPaletteOpenChange,
}: WorkbenchProps) {
  const [paletteInternal, setPaletteInternal] = useState(false);
  const [sheet, setSheet] = useState<Snap>("peek");

  const open = paletteOpen ?? paletteInternal;
  const setOpen = onPaletteOpenChange ?? setPaletteInternal;

  return (
    <section className="max-w-[1440px] mx-auto px-4 pb-16">
      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="hidden lg:block rounded-lg border border-steel-200 bg-surface h-fit lg:sticky lg:top-[68px] no-print">
          {manifest}
        </aside>
        <div className="space-y-4">
          {stage}
          {result}
          {footer}
        </div>
      </div>
      <div className="lg:hidden">
        <BottomSheet snap={sheet} onSnap={setSheet}>
          {manifest}
        </BottomSheet>
        <div style={{ height: "120px" }} aria-hidden />
      </div>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        commands={commands}
      />
    </section>
  );
}

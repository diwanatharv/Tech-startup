"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { TruckForm, type TruckFormValue } from "@/components/calculator/truck-form";
import { TruckResultPanel } from "@/components/calculator/truck-result-panel";
import { ShareButton } from "@/components/calculator/share-button";
import { ViewerToolbar } from "@/components/calculator/viewer-toolbar";
import type { Command } from "@/components/command-palette";
import { CanvasSkeleton } from "@/components/three/canvas-skeleton";
import type { ToolMode, ViewPreset, ViewerApi } from "@/components/three/container-viewer";
import { Workbench } from "@/components/workbench";
import type { TruckPlan } from "@/lib/truck-engine";
import type { SpacePreset } from "@/lib/presets";
import { TRUCK_PRESETS } from "@/lib/presets";
import { useShortcuts } from "@/lib/use-shortcut";

const ContainerViewer = dynamic(
  () => import("@/components/three/container-viewer"),
  { ssr: false, loading: () => <CanvasSkeleton /> },
);

interface Props {
  initial: TruckFormValue;
}

export function TruckIsland({ initial }: Props) {
  const [plan, setPlan] = useState<TruckPlan | null>(null);
  const [truck, setTruck] = useState<SpacePreset>(TRUCK_PRESETS[initial.truckId]);
  const [view, setView] = useState<ViewPreset>("iso");
  const [maxZCm] = useState<number | null>(null);
  const [palette, setPalette] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [revealCount, setRevealCount] = useState<number | null>(null);
  const [tool, setTool] = useState<ToolMode>("orbit");
  const [focusName, setFocusName] = useState<string | null>(null);
  const viewerRef = useRef<ViewerApi>(null);

  const previewContainer = useMemo(() => ({ l: truck.l, w: truck.w, h: truck.h }), [truck]);
  const totalSteps = plan?.pack.placements.length ?? 0;
  const stepIndex = revealCount ?? totalSteps;

  function switchView(v: ViewPreset) { setView(v); viewerRef.current?.setView(v); }
  function resetCamera() { switchView("iso"); }
  function takeScreenshot() {
    const url = viewerRef.current?.screenshot();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `loadplot-truck-${truck.id}-${Date.now()}.png`;
    a.click();
    toast.success("Screenshot saved");
  }
  function togglePlay() {
    if (totalSteps === 0) return;
    if (playing) { setPlaying(false); return; }
    const start = stepIndex >= totalSteps ? 0 : stepIndex;
    setRevealCount(start);
    setPlaying(true);
    const step = Math.max(1, Math.floor(totalSteps / 120));
    let i = start;
    const interval = window.setInterval(() => {
      i += step;
      if (i >= totalSteps) { setRevealCount(totalSteps); setPlaying(false); window.clearInterval(interval); }
      else setRevealCount(i);
    }, 40);
  }

  useShortcuts([
    { key: "1", handler: () => switchView("iso") },
    { key: "2", handler: () => switchView("front") },
    { key: "3", handler: () => switchView("side") },
    { key: "4", handler: () => switchView("top") },
    { key: "r", handler: resetCamera },
    { key: "s", handler: takeScreenshot },
    { key: " ", handler: togglePlay },
    { key: "k", modifiers: ["mod"], handler: () => setPalette(true) },
    { key: "Escape", handler: () => { setFocusName(null); setTool("orbit"); } },
  ]);

  const commands: Command[] = useMemo(() => [
    { id: "v-iso", label: "Switch to 3D view", keys: "1", run: () => switchView("iso") },
    { id: "v-top", label: "Switch to Top view", keys: "4", run: () => switchView("top") },
    { id: "reset", label: "Reset camera", keys: "R", run: resetCamera },
    { id: "shot", label: "Save screenshot", keys: "S", run: takeScreenshot },
    { id: "play", label: playing ? "Pause playback" : "Play loading steps", keys: "Space", run: togglePlay },
    { id: "print", label: "Open PDF load report", hint: "Print", run: () => window.print() },
  ], [playing, totalSteps]);

  const manifestBody = (
    <>
      <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-steel-200">
        <div className="section-label">Manifest</div>
        <button
          type="button"
          onClick={() => setPalette(true)}
          className="text-[11px] font-mono text-steel-500 border border-steel-200 rounded-md px-1.5 py-0.5 hover:text-ink"
          title="Open command palette"
        >
          ⌘K
        </button>
      </div>
      <div className="p-4">
        <TruckForm
          initial={initial}
          onPlanChange={(p, t) => { setPlan(p); setTruck(t); }}
        />
      </div>
      <div className="px-4 py-3 border-t border-steel-200">
        <ShareButton />
      </div>
    </>
  );

  const stage = (
    <div className="relative rounded-lg overflow-hidden border border-stage-line bg-stage h-[60vh] min-h-[460px] shadow-stage">
      <ContainerViewer
        ref={viewerRef}
        result={plan?.pack ?? null}
        previewContainer={previewContainer}
        maxZCm={maxZCm}
        revealCount={revealCount}
        focusName={focusName}
        onBoxPick={(pick) => setFocusName(pick ? pick.name : null)}
        tool={tool}
      />
      <ViewerToolbar
        view={view}
        onView={switchView}
        onScreenshot={takeScreenshot}
        playing={playing}
        onPlay={togglePlay}
        onReset={resetCamera}
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        onStep={(i) => { setPlaying(false); setRevealCount(i >= totalSteps ? null : i); }}
      />
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
        {plan ? (
          <>
            <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-stage-text text-[12px]">
              <span className="font-mono tabular">{plan.itemsFitted}</span> fit
            </span>
            {plan.palletsFitted > 0 ? (
              <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-stage-text text-[12px]">
                <span className="font-mono tabular">{plan.palletsFitted}</span> pallets
              </span>
            ) : null}
            {plan.ldm > 0 ? (
              <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-stage-text text-[12px]">
                LDM <span className="font-mono tabular ml-1">{plan.ldm.toFixed(1)}</span>
              </span>
            ) : null}
            {plan.payloadWarning ? (
              <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-chip bg-stage-raised border border-warning-stage text-warning-stage text-[12px]">
                <span className="h-1.5 w-1.5 rounded-full bg-warning-stage" />
                Payload near limit
              </span>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );

  return (
    <Workbench
      manifest={manifestBody}
      stage={stage}
      result={<TruckResultPanel plan={plan} />}
      commands={commands}
      paletteOpen={palette}
      onPaletteOpenChange={setPalette}
    />
  );
}

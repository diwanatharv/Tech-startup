"use client";

import type { ContainerType, PackResult } from "@packing-app/types";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { BottomSheet, type Snap } from "@/components/bottom-sheet";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { FixSuggestions } from "@/components/calculator/fix-suggestions";
import { ItemRows } from "@/components/calculator/item-rows";
import { LayerSlider } from "@/components/calculator/layer-slider";
import { PackResultPanel } from "@/components/calculator/pack-result-panel";
import { ShareButton } from "@/components/calculator/share-button";
import { ViewerToolbar } from "@/components/calculator/viewer-toolbar";
import { CommandPalette, type Command } from "@/components/command-palette";
import { CanvasSkeleton } from "@/components/three/canvas-skeleton";
import type {
  ToolMode,
  ViewPreset,
  ViewerApi,
} from "@/components/three/container-viewer";
import { CONTAINER_PRESETS } from "@/lib/containers";
import type { CalculatorFormValues } from "@/lib/schemas";
import { cmToIn, roundTo } from "@/lib/units";
import { useShortcuts } from "@/lib/use-shortcut";

const ContainerViewer = dynamic(
  () => import("@/components/three/container-viewer"),
  { ssr: false, loading: () => <CanvasSkeleton /> },
);

interface CalculatorIslandProps {
  initial: {
    l: number;
    w: number;
    h: number;
    qty: number;
    container: CalculatorFormValues["container"];
    u: "cm" | "in";
  };
}

export function CalculatorIsland({ initial }: CalculatorIslandProps) {
  const [result, setResult] = useState<PackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeContainer, setActiveContainer] = useState(initial.container);
  const [override, setOverride] = useState<{
    value: ContainerType;
    nonce: number;
  }>();
  const [view, setView] = useState<ViewPreset>("iso");
  const [maxZCm, setMaxZCm] = useState<number | null>(null);
  const [revealCount, setRevealCount] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [palette, setPalette] = useState(false);
  const [focusName, setFocusName] = useState<string | null>(null);
  const [tool, setTool] = useState<ToolMode>("orbit");
  const [measurePts, setMeasurePts] = useState<
    { x: number; y: number; z: number }[]
  >([]);
  const [sheet, setSheet] = useState<Snap>("peek");
  const viewerRef = useRef<ViewerApi>(null);

  const measureDistanceM =
    measurePts.length === 2
      ? Math.hypot(
          measurePts[0].x - measurePts[1].x,
          measurePts[0].y - measurePts[1].y,
          measurePts[0].z - measurePts[1].z,
        )
      : null;

  const applyFix = (next: ContainerType) => {
    setActiveContainer(next);
    setOverride({ value: next, nonce: (override?.nonce ?? 0) + 1 });
  };

  const toDisplay = (cm: number): number =>
    initial.u === "in" ? roundTo(cmToIn(cm), 2) : cm;
  const formInitial: CalculatorFormValues = {
    l: toDisplay(initial.l),
    w: toDisplay(initial.w),
    h: toDisplay(initial.h),
    qty: initial.qty,
    container: initial.container,
    units: initial.u,
  };

  const previewContainer = CONTAINER_PRESETS[activeContainer];
  const totalSteps = result?.placements.length ?? 0;
  const stepIndex = revealCount ?? totalSteps;

  function switchView(v: ViewPreset) {
    setView(v);
    viewerRef.current?.setView(v);
  }
  function resetCamera() {
    switchView("iso");
  }
  function takeScreenshot() {
    const url = viewerRef.current?.screenshot();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `loadplot-${activeContainer}-${Date.now()}.png`;
    a.click();
    toast.success("Screenshot saved");
  }
  function togglePlay() {
    if (totalSteps === 0) return;
    if (playing) {
      setPlaying(false);
      return;
    }
    const start = stepIndex >= totalSteps ? 0 : stepIndex;
    setRevealCount(start);
    setPlaying(true);
    const step = Math.max(1, Math.floor(totalSteps / 120));
    let i = start;
    const interval = window.setInterval(() => {
      i += step;
      if (i >= totalSteps) {
        setRevealCount(totalSteps);
        setPlaying(false);
        window.clearInterval(interval);
        return;
      }
      setRevealCount(i);
    }, 40);
    // Stash the interval id so the next togglePlay can clear it.
    (window as unknown as { __loadplotTick?: number }).__loadplotTick = interval;
  }

  // Keyboard shortcuts (brief §10).
  useShortcuts([
    { key: "1", handler: () => switchView("iso") },
    { key: "2", handler: () => switchView("front") },
    { key: "3", handler: () => switchView("side") },
    { key: "4", handler: () => switchView("top") },
    { key: "5", handler: () => switchView("loader") },
    { key: "r", handler: resetCamera },
    { key: "s", handler: takeScreenshot },
    { key: " ", handler: togglePlay },
    { key: "k", modifiers: ["mod"], handler: () => setPalette(true) },
    {
      key: "m",
      handler: () => {
        setTool((t) => (t === "measure" ? "orbit" : "measure"));
        setMeasurePts([]);
      },
    },
    {
      key: "Escape",
      handler: () => {
        setFocusName(null);
        setMeasurePts([]);
        setTool("orbit");
      },
    },
  ]);

  const commands: Command[] = useMemo(
    () => [
      { id: "v-iso", label: "Switch to 3D view", keys: "1", run: () => switchView("iso") },
      { id: "v-front", label: "Switch to Front view", keys: "2", run: () => switchView("front") },
      { id: "v-side", label: "Switch to Side view", keys: "3", run: () => switchView("side") },
      { id: "v-top", label: "Switch to Top view", keys: "4", run: () => switchView("top") },
      { id: "v-loader", label: "Switch to Loader view", keys: "5", run: () => switchView("loader") },
      { id: "reset", label: "Reset camera", keys: "R", run: resetCamera },
      { id: "shot", label: "Save screenshot", keys: "S", run: takeScreenshot },
      { id: "play", label: playing ? "Pause playback" : "Play loading steps", keys: "Space", run: togglePlay },
      { id: "print", label: "Open PDF load report", hint: "Print", run: () => window.print() },
      { id: "20ft", label: "Switch to 20ft standard", run: () => applyFix("20ft_standard") },
      { id: "40ft", label: "Switch to 40ft standard", run: () => applyFix("40ft_standard") },
      { id: "40hc", label: "Switch to 40ft high cube", run: () => applyFix("40ft_hc") },
      { id: "40reefer", label: "Switch to 40ft reefer", run: () => applyFix("40ft_reefer") },
      { id: "40ot", label: "Switch to 40ft open-top", run: () => applyFix("40ft_open_top") },
      {
        id: "measure",
        label: tool === "measure" ? "Exit measure tool" : "Measure between two boxes",
        keys: "M",
        run: () => {
          setTool((t) => (t === "measure" ? "orbit" : "measure"));
          setMeasurePts([]);
        },
      },
      {
        id: "clear-focus",
        label: "Clear selection",
        keys: "Esc",
        run: () => {
          setFocusName(null);
          setMeasurePts([]);
        },
      },
    ],
    [playing, totalSteps, tool],
  );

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
        <CalculatorForm
          initial={formInitial}
          onResult={setResult}
          onLoadingChange={setLoading}
          onContainerChange={setActiveContainer}
          containerOverride={override}
        />
        <ItemRows result={result} focusName={focusName} onFocus={setFocusName} />
      </div>
      <div className="px-4 py-3 border-t border-steel-200">
        <ShareButton />
      </div>
    </>
  );

  return (
    <section className="max-w-[1440px] mx-auto px-4 pb-16">
      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Manifest panel (desktop + tablet landscape) */}
        <aside className="hidden lg:block rounded-lg border border-steel-200 bg-surface h-fit lg:sticky lg:top-[68px] no-print">
          {manifestBody}
        </aside>

        {/* Stage + results */}
        <div className="space-y-4">
          <div className="relative rounded-lg overflow-hidden border border-stage-line bg-stage h-[60vh] min-h-[460px] shadow-stage">
            <ContainerViewer
              ref={viewerRef}
              result={result}
              previewContainer={previewContainer}
              maxZCm={maxZCm}
              revealCount={revealCount}
              focusName={focusName}
              onBoxPick={(pick) =>
                setFocusName(pick ? pick.name : null)
              }
              tool={tool}
              onMeasure={(points) =>
                setMeasurePts(
                  points.map((p) => ({ x: p.x, y: p.y, z: p.z })),
                )
              }
            />
            <StageHud result={result} loading={loading} />
            <FixSuggestions
              result={result}
              current={activeContainer}
              onApply={applyFix}
            />
            {result && result.placements.length > 0 ? (
              <LayerSlider
                maxHeightCm={result.container.h}
                value={maxZCm ?? result.container.h}
                onChange={(v) =>
                  setMaxZCm(v >= result.container.h ? null : v)
                }
              />
            ) : null}
            <ViewerToolbar
              view={view}
              onView={switchView}
              onScreenshot={takeScreenshot}
              playing={playing}
              onPlay={togglePlay}
              onReset={resetCamera}
              stepIndex={stepIndex}
              totalSteps={totalSteps}
              onStep={(i) => {
                setPlaying(false);
                setRevealCount(i >= totalSteps ? null : i);
              }}
            />
            <PlotRulers containerM={previewContainer.l / 100} />
            {tool === "measure" ? (
              <div className="absolute top-14 left-3 pointer-events-none">
                <span className="inline-flex items-center gap-2 h-7 px-2.5 rounded-chip bg-stage-raised border border-orange-700 text-stage-text text-[12px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-600" />
                  Measure — click two boxes
                  {measureDistanceM != null ? (
                    <span className="font-mono tabular text-orange-600 ml-1">
                      {measureDistanceM.toFixed(2)} m
                    </span>
                  ) : null}
                </span>
              </div>
            ) : null}
          </div>
          <PackResultPanel result={result} isLoading={loading} />
          <div className="print-title-block">
            Loadplot · {activeContainer.replace("_", " ")} ·{" "}
            {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Mobile bottom sheet mirrors the manifest */}
      <div className="lg:hidden">
        <BottomSheet snap={sheet} onSnap={setSheet}>
          {manifestBody}
        </BottomSheet>
        <div style={{ height: "120px" }} aria-hidden />
      </div>

      <CommandPalette
        open={palette}
        onClose={() => setPalette(false)}
        commands={commands}
      />
    </section>
  );
}

function StageHud({
  result,
  loading,
}: {
  result: PackResult | null;
  loading: boolean;
}) {
  return (
    <>
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
        {loading ? (
          <Chip tone="muted">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-warning-stage animate-pulse mr-1.5" />
            Recalculating
          </Chip>
        ) : result ? (
          <>
            <Chip>
              <span className="font-mono tabular text-stage-text">
                {result.fitted_count.toLocaleString()}
                <span className="text-stage-muted">
                  /{(result.fitted_count + result.unfit_count).toLocaleString()}
                </span>
              </span>{" "}
              fit
            </Chip>
            <Chip tone={result.utilization_pct >= 50 ? "success" : "muted"}>
              Vol{" "}
              <span className="font-mono tabular ml-1 text-stage-text">
                {result.utilization_pct.toFixed(0)}%
              </span>
            </Chip>
            {result.unfit_count > 0 ? (
              <Chip tone="warning">
                <span className="font-mono tabular text-stage-text mr-1">
                  {result.unfit_count.toLocaleString()}
                </span>
                left out
              </Chip>
            ) : null}
          </>
        ) : null}
      </div>

      {result ? (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[11px] font-mono tabular text-stage-muted pointer-events-none hidden sm:block">
          {(result.container.l / 100).toFixed(2)} ×{" "}
          {(result.container.w / 100).toFixed(2)} ×{" "}
          {(result.container.h / 100).toFixed(2)} m
        </div>
      ) : null}

      <ViewCube />
    </>
  );
}

function PlotRulers({ containerM }: { containerM: number }) {
  const step = containerM <= 6 ? 1 : 2;
  const ticks: number[] = [];
  for (let m = 0; m <= Math.ceil(containerM); m += step) ticks.push(m);
  return (
    <div
      aria-hidden
      className="absolute left-0 right-0 bottom-0 h-6 pointer-events-none flex items-end justify-between px-6 pb-1"
    >
      {ticks.map((m) => (
        <div key={m} className="flex flex-col items-center">
          <div className="h-1.5 w-px bg-stage-line" />
          <div className="mt-0.5 text-[10px] font-mono text-stage-muted">
            {m}m
          </div>
        </div>
      ))}
    </div>
  );
}

function Chip({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "muted" | "success" | "warning";
}) {
  const color =
    tone === "warning"
      ? "text-warning-stage"
      : tone === "success"
        ? "text-success-stage"
        : tone === "muted"
          ? "text-stage-muted"
          : "text-stage-text";
  return (
    <span
      className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-chip bg-stage-raised border border-stage-line text-[12px] ${color}`}
    >
      {children}
    </span>
  );
}

function ViewCube() {
  return (
    <div
      className="absolute top-3 right-3 h-16 w-16 rounded-md border border-stage-line bg-stage-raised/80 backdrop-blur text-stage-text pointer-events-none"
      aria-hidden
    >
      <svg viewBox="-20 -20 100 100" className="h-full w-full">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M10 20 L30 10 L50 20 L30 30 Z" fill="var(--stage-raised)" />
          <path d="M10 20 L10 50 L30 60 L30 30 Z" />
          <path
            d="M50 20 L50 50 L30 60 L30 30 Z"
            fill="var(--orange-700)"
            fillOpacity="0.9"
          />
        </g>
        <text
          x="40"
          y="48"
          fontSize="8"
          fontFamily="var(--font-mono)"
          fill="white"
          textAnchor="middle"
        >
          FRONT
        </text>
      </svg>
    </div>
  );
}

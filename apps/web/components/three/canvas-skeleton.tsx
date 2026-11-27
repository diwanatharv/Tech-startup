export function CanvasSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading 3D view"
      className="flex h-full min-h-[50vh] w-full items-center justify-center bg-stage text-stage-muted"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-6 w-6 rounded-full border-2 border-stage-line border-t-stage-text animate-spin" />
        <span className="text-xs font-mono">Loading stage…</span>
      </div>
    </div>
  );
}

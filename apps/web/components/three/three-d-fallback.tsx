import { strings } from "@/lib/strings";

export function ThreeDFallback() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <svg
        viewBox="0 0 120 80"
        className="h-20 w-32 text-muted-foreground"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M20 60 L60 70 L100 60 L60 50 Z" />
        <path d="M20 60 L20 30 L60 20 L60 50" />
        <path d="M60 20 L100 30 L100 60" />
        <path d="M20 30 L60 40 L100 30" />
        <path d="M60 40 L60 70" />
      </svg>
      <p className="max-w-xs text-sm text-muted-foreground">{strings.threeDFallback}</p>
    </div>
  );
}

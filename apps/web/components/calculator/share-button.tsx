"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { analytics } from "@/lib/analytics";
import { strings } from "@/lib/strings";

export function ShareButton() {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sync = () => setUrl(window.location.href);
    sync();
    // Form rewrites URL via replaceState on every edit; mirror it.
    const id = window.setInterval(sync, 500);
    return () => window.clearInterval(id);
  }, []);

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(strings.share.success);
      analytics.shareClicked();
    } catch {
      toast.error("Clipboard unavailable. Select the link to copy.");
    }
  }

  return (
    <div className="flex w-full gap-2 items-center rounded-lg border border-border bg-surface-1 px-3 py-2">
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 text-muted-foreground shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
      <input
        readOnly
        value={url}
        aria-label="Shareable plan URL"
        onFocus={(e) => e.currentTarget.select()}
        className="flex-1 bg-transparent text-xs text-foreground tabular-nums focus:outline-none truncate"
      />
      <Button variant="outline" size="sm" onClick={copy} aria-label={strings.share.label}>
        Copy
      </Button>
    </div>
  );
}

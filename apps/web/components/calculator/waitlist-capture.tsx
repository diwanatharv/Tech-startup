"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { analytics } from "@/lib/analytics";
import { strings } from "@/lib/strings";

const FORMSPREE = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;

export function WaitlistCapture() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      if (FORMSPREE) {
        const res = await fetch(FORMSPREE, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ email, source: "container-calculator" }),
        });
        if (!res.ok) throw new Error("submit_failed");
      }
      // If FORMSPREE is not configured in local dev, fall through so the UX still proves out.
      analytics.waitlistSubmit();
      setDone(true);
      toast.success(strings.waitlist.success);
    } catch {
      toast.error(strings.errors.somethingWrong);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="max-w-lg p-5 md:p-6">
      <div className="text-[17px] font-bold text-milk">{strings.waitlist.heading}</div>
      <p className="mt-1.5 text-[13.5px] font-medium leading-relaxed text-lilac">
        {strings.waitlist.body}
      </p>
      {done ? (
        <div className="mt-4 text-[13.5px] font-semibold text-success-text" role="status">
          {strings.waitlist.success}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            required
            autoComplete="email"
            aria-label="Email address"
            placeholder={strings.waitlist.inputPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 min-w-0 flex-1"
          />
          <Button type="submit" disabled={submitting} className="h-11 px-5">
            {strings.waitlist.cta}
          </Button>
        </form>
      )}
    </Card>
  );
}

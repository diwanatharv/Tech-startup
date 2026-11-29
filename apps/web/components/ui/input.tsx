import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Short caption inside the field's left edge ("L", "Qty"), so a filled
   *  value never loses its meaning once the placeholder is gone. */
  lead?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, lead, ...props }, ref) => {
    const input = (
      <input
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-md bg-control px-3 py-2 text-[13.5px] text-milk tabular",
          "placeholder:text-lilac-text",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-select",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-danger",
          lead && (lead.length > 1 ? "pl-11" : "pl-8"),
          className,
        )}
        {...props}
      />
    );
    if (!lead) return input;
    return (
      <div className="relative w-full">
        <span
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-lilac-text"
        >
          {lead}
        </span>
        {input}
      </div>
    );
  },
);
Input.displayName = "Input";

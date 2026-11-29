import * as React from "react";
import { cn } from "@/lib/utils";

/* A plum2 card: separated from the plum ground by tone, never by a border. */
export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-xl bg-surface p-4 transition-colors", className)}
      {...props}
    />
  ),
);
Card.displayName = "Card";

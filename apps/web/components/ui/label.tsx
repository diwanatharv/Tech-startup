import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-medium text-foreground block mb-1.5",
      "peer-disabled:opacity-70 peer-disabled:cursor-not-allowed",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

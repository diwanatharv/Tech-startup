import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-[13.5px] font-semibold leading-[1.2] text-milk block mb-1.5",
      "peer-disabled:opacity-70 peer-disabled:cursor-not-allowed",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

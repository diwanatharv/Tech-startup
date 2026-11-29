import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "ghost" | "outline" | "destructive";
type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/*
 * `default` is the lime capsule: the one main action on a screen.
 * `outline` is the soft button for secondary actions (control fill, 6px).
 * `ghost` is a bare text button that fills on hover.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 press",
        "disabled:opacity-50 disabled:pointer-events-none",
        variant === "default" &&
          "rounded-chip bg-lime text-on-accent font-bold hover:bg-lime-press",
        variant === "ghost" && "rounded-md font-semibold text-milk hover:bg-control",
        variant === "outline" &&
          "rounded-md font-normal bg-control text-milk active:bg-control-selected",
        variant === "destructive" && "rounded-chip bg-danger text-on-accent font-bold",
        size === "default" && "h-10 px-5 text-[14px]",
        size === "sm" && "h-8 px-3 text-[13.5px]",
        size === "lg" && "h-[42px] px-6 text-[14px] min-w-[208px]",
        size === "icon" && "h-10 w-10",
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";

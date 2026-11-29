import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "ghost" | "outline" | "destructive";
type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/*
 * Every button is a keycap (`.key`): a face, a darker lip and a rim, pressed
 * down on click. `default` is the lime key: the one main action on a screen.
 * `outline` is the soft key for secondary actions. `ghost` is a quiet key on
 * the plum ground.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "key inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg",
        "disabled:opacity-50 disabled:pointer-events-none",
        variant === "default" && "bg-lime text-on-accent font-bold hover:bg-lime-press",
        variant === "ghost" && "bg-plum2 text-milk font-semibold hover:bg-control",
        variant === "outline" && "bg-control text-milk font-semibold hover:bg-control-selected",
        variant === "destructive" && "bg-danger text-on-accent font-bold",
        size === "default" && "h-10 px-5 text-[14px]",
        size === "sm" && "h-8 px-3 rounded-md text-[13px]",
        size === "lg" && "h-11 px-6 text-[14px] min-w-[208px]",
        size === "icon" && "h-10 w-10",
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";

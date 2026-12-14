import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] text-[13px] font-semibold tracking-[-.01em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-45 active:scale-[.98]",
  {
    variants: {
      variant: {
        default: "border border-white/60 bg-white/24 text-black shadow-[0_8px_24px_rgba(57,72,125,.1),inset_0_1px_0_rgba(255,255,255,.85)] backdrop-blur-2xl hover:-translate-y-0.5 hover:bg-white/40",
        outline: "border border-white/60 bg-white/20 text-[#1f2a44] shadow-[0_7px_20px_rgba(57,72,125,.08),inset_0_1px_0_rgba(255,255,255,.85)] backdrop-blur-2xl hover:-translate-y-0.5 hover:bg-white/38",
        ghost: "text-[#66708d] hover:bg-white/45 hover:text-[#27304d]",
        danger: "border border-white/50 bg-[#ff4f8b]/85 text-white shadow-[0_8px_24px_rgba(255,79,139,.22)] hover:bg-[#f63b7c]",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 rounded-xl px-3 text-xs",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = "Button";

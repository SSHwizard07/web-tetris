import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-12 w-full rounded-[14px] border border-white/65 bg-white/22 px-4 text-[14px] text-[#1f2a44] shadow-[inset_0_2px_10px_rgba(68,79,130,.07),0_1px_0_rgba(255,255,255,.85)] backdrop-blur-2xl outline-none transition placeholder:text-[#8490aa] focus:border-[#007aff]/45 focus:bg-white/38 focus:ring-4 focus:ring-[#007aff]/10",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

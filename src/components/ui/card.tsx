import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "glass-card rounded-[26px] border border-white/70 bg-white/40 shadow-[0_18px_55px_rgba(60,73,130,.12),inset_0_1px_0_rgba(255,255,255,.95)] backdrop-blur-2xl",
        className,
      )}
      {...props}
    />
  );
}

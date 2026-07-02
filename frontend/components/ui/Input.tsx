import { cn } from "@/lib/utils";
import { InputHTMLAttributes } from "react";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full bg-base border border-border rounded-lg px-3.5 py-2.5 text-sm text-fg placeholder:text-muted",
        "focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-colors",
        "font-mono",
        className
      )}
      {...props}
    />
  );
}

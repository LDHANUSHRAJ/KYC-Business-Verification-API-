import { cn } from "@/lib/utils";
import { verdictClass } from "@/lib/utils";

export function VerdictBadge({ verdict }: { verdict: string }) {
  return <span className={verdictClass(verdict)}>{verdict}</span>;
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded-md border border-border bg-elevated text-fg-dim",
        className
      )}
    >
      {children}
    </span>
  );
}

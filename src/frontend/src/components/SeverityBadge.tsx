import type { SeverityLevel } from "../types/api";

interface SeverityBadgeProps {
  severity: SeverityLevel;
  className?: string;
}

const CONFIG: Record<SeverityLevel, { label: string; classes: string }> = {
  critical: {
    label: "CRITICAL",
    classes: "border-destructive/50 bg-destructive/15 text-destructive",
  },
  high: {
    label: "HIGH",
    classes: "border-orange-500/40 bg-orange-500/10 text-orange-400",
  },
  medium: {
    label: "MEDIUM",
    classes: "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",
  },
  low: {
    label: "LOW",
    classes: "border-primary/30 bg-primary/10 text-primary",
  },
  info: {
    label: "INFO",
    classes: "border-secondary/30 bg-secondary/10 text-secondary",
  },
};

export default function SeverityBadge({
  severity,
  className = "",
}: SeverityBadgeProps) {
  const { label, classes } = CONFIG[severity];
  return (
    <span
      className={[
        "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        classes,
        className,
      ].join(" ")}
    >
      {label}
    </span>
  );
}

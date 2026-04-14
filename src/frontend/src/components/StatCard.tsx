import type { ReactNode } from "react";
import type { SeverityLevel } from "../types/api";
import SeverityBadge from "./SeverityBadge";

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  severity?: SeverityLevel;
  icon?: ReactNode;
  dataOcid?: string;
  glowAlert?: boolean;
}

export default function StatCard({
  label,
  value,
  subValue,
  trend,
  trendLabel,
  severity,
  icon,
  dataOcid,
  glowAlert = false,
}: StatCardProps) {
  const trendColors = {
    up: "text-destructive",
    down: "text-primary",
    neutral: "text-muted-foreground",
  };
  const trendSymbols = { up: "↑", down: "↓", neutral: "→" };

  return (
    <div
      data-ocid={dataOcid}
      className={[
        "rounded border bg-card p-4 transition-smooth",
        glowAlert
          ? "glow-red border-destructive/30"
          : "border-border hover:border-primary/30 hover:glow-green",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {label}
          </p>
          <p
            className={[
              "font-display text-2xl font-bold leading-none tabular-nums",
              glowAlert ? "text-destructive" : "text-primary",
            ].join(" ")}
          >
            {value}
          </p>
          {subValue && (
            <p className="mt-1 font-mono text-xs text-muted-foreground truncate">
              {subValue}
            </p>
          )}
          {(trend || severity) && (
            <div className="mt-2 flex items-center gap-2">
              {trend && trendLabel && (
                <span className={`font-mono text-xs ${trendColors[trend]}`}>
                  {trendSymbols[trend]} {trendLabel}
                </span>
              )}
              {severity && <SeverityBadge severity={severity} />}
            </div>
          )}
        </div>
        {icon && (
          <div
            className={[
              "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded border",
              glowAlert
                ? "border-destructive/30 bg-destructive/10 text-destructive"
                : "border-primary/20 bg-primary/10 text-primary",
            ].join(" ")}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

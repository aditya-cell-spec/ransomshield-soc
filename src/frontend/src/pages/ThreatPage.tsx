import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "../components/StatCard";
import type { ApiCallClassification, ThreatCategory } from "../types/api";

// ─── Simulation data ──────────────────────────────────────────────────────────
const ANOMALY_SCORE = 87;

const ZERO_DAY = {
  detected: true,
  patternType: "Polymorphic Behavior Chain",
  confidence: 94,
  signature: "None Required",
  detectionMethod: "BEHAVIORAL",
};

const LSTM = {
  detected: true,
  sequenceLength: 847,
  confidence: 89,
  pattern:
    "File enumeration → Shadow copy deletion → Encryption initialization",
};

const API_CALLS: ApiCallClassification[] = [
  {
    apiName: "CryptEncrypt",
    callCount: 4821,
    classifiedAs: "malicious",
    confidence: 0.98,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "svchost.exe",
  },
  {
    apiName: "WriteProcessMemory",
    callCount: 312,
    classifiedAs: "malicious",
    confidence: 0.96,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "explorer.exe",
  },
  {
    apiName: "VirtualAllocEx",
    callCount: 278,
    classifiedAs: "malicious",
    confidence: 0.94,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "powershell.exe",
  },
  {
    apiName: "MapViewOfFile",
    callCount: 193,
    classifiedAs: "malicious",
    confidence: 0.91,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "svchost.exe",
  },
  {
    apiName: "CreateRemoteThread",
    callCount: 47,
    classifiedAs: "malicious",
    confidence: 0.97,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "cmd.exe",
  },
  {
    apiName: "DeleteShadowCopy",
    callCount: 3,
    classifiedAs: "malicious",
    confidence: 0.99,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "wmic.exe",
  },
  {
    apiName: "NtCreateThreadEx",
    callCount: 58,
    classifiedAs: "malicious",
    confidence: 0.93,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "lsass.exe",
  },
  {
    apiName: "NetShareEnum",
    callCount: 72,
    classifiedAs: "malicious",
    confidence: 0.88,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "net.exe",
  },
  {
    apiName: "RegSetValueEx",
    callCount: 882,
    classifiedAs: "suspicious",
    confidence: 0.72,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "setup.exe",
  },
  {
    apiName: "OpenProcess",
    callCount: 1247,
    classifiedAs: "suspicious",
    confidence: 0.65,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "unknown.exe",
  },
  {
    apiName: "SetFileAttributes",
    callCount: 3419,
    classifiedAs: "suspicious",
    confidence: 0.58,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "backup.exe",
  },
  {
    apiName: "MoveFileEx",
    callCount: 641,
    classifiedAs: "suspicious",
    confidence: 0.61,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "system32.exe",
  },
  {
    apiName: "GetProcAddress",
    callCount: 5203,
    classifiedAs: "suspicious",
    confidence: 0.54,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "ntdll.dll",
  },
  {
    apiName: "LoadLibrary",
    callCount: 2918,
    classifiedAs: "suspicious",
    confidence: 0.49,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "kernel32.dll",
  },
  {
    apiName: "CreateToolhelp32Snapshot",
    callCount: 441,
    classifiedAs: "suspicious",
    confidence: 0.63,
    lastSeen: BigInt(Date.now()),
    sourceProcess: "taskmgr.exe",
  },
];

const THREAT_CATEGORIES: ThreatCategory[] = [
  {
    categoryName: "Ransomware",
    threatCount: 45,
    severity: "critical",
    description: "",
    indicators: [],
    lastDetected: BigInt(Date.now()),
  },
  {
    categoryName: "Trojan",
    threatCount: 12,
    severity: "high",
    description: "",
    indicators: [],
    lastDetected: BigInt(Date.now()),
  },
  {
    categoryName: "Rootkit",
    threatCount: 8,
    severity: "high",
    description: "",
    indicators: [],
    lastDetected: BigInt(Date.now()),
  },
  {
    categoryName: "Spyware",
    threatCount: 3,
    severity: "medium",
    description: "",
    indicators: [],
    lastDetected: BigInt(Date.now()),
  },
  {
    categoryName: "Other",
    threatCount: 7,
    severity: "low",
    description: "",
    indicators: [],
    lastDetected: BigInt(Date.now()),
  },
];

const CHART_COLORS: Record<string, string> = {
  Ransomware: "oklch(0.57 0.24 22)",
  Trojan: "oklch(0.65 0.18 35)",
  Rootkit: "oklch(0.75 0.18 60)",
  Spyware: "oklch(0.72 0.22 142)",
  Other: "oklch(0.62 0.12 250)",
};

// ─── Radial gauge ─────────────────────────────────────────────────────────────
function scoreColor(score: number): string {
  if (score > 80) return "oklch(0.57 0.24 22)";
  if (score > 60) return "oklch(0.75 0.18 60)";
  return "oklch(0.72 0.22 142)";
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  r: number,
  a1: number,
  a2: number,
  large: boolean,
) {
  const s = polar(cx, cy, r, a1);
  const e = polar(cx, cy, r, a2);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large ? 1 : 0} 1 ${e.x} ${e.y}`;
}

function AnomalyGauge({ score }: { score: number }) {
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const r = 68;
  const startAngle = -210;
  const endAngle = 30;
  const totalDeg = endAngle - startAngle;
  const valueDeg = (score / 100) * totalDeg;
  const color = scoreColor(score);
  const trackPath = arcPath(cx, cy, r, startAngle, endAngle, totalDeg > 180);
  const filledPath = arcPath(
    cx,
    cy,
    r,
    startAngle,
    startAngle + valueDeg,
    valueDeg > 180,
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Anomaly score ${score} out of 100`}
    >
      <path
        d={trackPath}
        fill="none"
        stroke="oklch(0.2 0.04 250)"
        strokeWidth={12}
        strokeLinecap="round"
      />
      <path
        d={filledPath}
        fill="none"
        stroke={color}
        strokeWidth={12}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 8px ${color})` }}
      />
      <text
        x={cx}
        y={cy - 4}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize={38}
        fontFamily="var(--font-display)"
        fontWeight={700}
      >
        {score}
      </text>
      <text
        x={cx}
        y={cx + 20}
        textAnchor="middle"
        fill="oklch(0.55 0 0)"
        fontSize={10}
        fontFamily="var(--font-mono)"
        letterSpacing="2"
      >
        /100
      </text>
      <text
        x={cx}
        y={cx + 40}
        textAnchor="middle"
        fill="oklch(0.55 0 0)"
        fontSize={8}
        fontFamily="var(--font-mono)"
        letterSpacing="1"
      >
        {score > 80
          ? "CRITICAL RISK"
          : score > 60
            ? "ELEVATED RISK"
            : "NOMINAL"}
      </text>
    </svg>
  );
}

// ─── Classification badge ─────────────────────────────────────────────────────
type ClassType = "malicious" | "suspicious" | "benign";

const classCfg: Record<ClassType, { label: string; cls: string }> = {
  malicious: {
    label: "MALICIOUS",
    cls: "border-destructive/50 bg-destructive/15 text-destructive",
  },
  suspicious: {
    label: "SUSPICIOUS",
    cls: "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",
  },
  benign: {
    label: "SAFE",
    cls: "border-primary/30 bg-primary/10 text-primary",
  },
};

function ClassBadge({ c }: { c: string }) {
  const key = (
    ["malicious", "suspicious", "benign"].includes(c) ? c : "benign"
  ) as ClassType;
  const { label, cls } = classCfg[key];
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${cls}`}
    >
      {label}
    </span>
  );
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────
interface TooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}
function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded border border-border bg-card px-3 py-2 font-mono text-xs shadow-lg">
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="font-bold text-primary">{payload[0].value} threats</p>
    </div>
  );
}

// ─── Sort helpers ─────────────────────────────────────────────────────────────
type SortKey = "apiName" | "callCount" | "classifiedAs";
type SortDir = "asc" | "desc";

export default function ThreatPage() {
  const [sortKey, setSortKey] = useState<SortKey>("classifiedAs");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(k: SortKey) {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("asc");
    }
  }

  const sorted = [...API_CALLS].sort((a, b) => {
    const va = a[sortKey] as string | number;
    const vb = b[sortKey] as string | number;
    const cmp = va < vb ? -1 : va > vb ? 1 : 0;
    return sortDir === "asc" ? cmp : -cmp;
  });

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k)
      return (
        <span className="ml-1 text-[10px] text-muted-foreground/40">⇅</span>
      );
    return (
      <span className="ml-1 text-[10px] text-primary">
        {sortDir === "asc" ? "↑" : "↓"}
      </span>
    );
  }

  function rowCls(c: string) {
    if (c === "malicious")
      return "border-b border-destructive/10 bg-destructive/5 hover:bg-destructive/10 transition-colors";
    if (c === "suspicious")
      return "border-b border-yellow-500/10 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors";
    return "border-b border-border hover:bg-muted/30 transition-colors";
  }

  const maliciousCount = API_CALLS.filter(
    (a) => a.classifiedAs === "malicious",
  ).length;
  const suspiciousCount = API_CALLS.filter(
    (a) => a.classifiedAs === "suspicious",
  ).length;

  return (
    <div className="flex flex-col gap-6 p-6" data-ocid="threat-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold uppercase tracking-wider text-foreground">
            Threat Intelligence
          </h1>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Multi-Layer AI Detection · XGBoost · Random Forest · LSTM
          </p>
        </div>
        <div className="flex items-center gap-2 rounded border border-primary/20 bg-primary/5 px-3 py-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
            Live Analysis
          </span>
        </div>
      </div>

      {/* Zero-day stat row */}
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        data-ocid="zeroday-stats"
      >
        <StatCard
          label="Unknown Patterns"
          value="23"
          severity="critical"
          glowAlert
          dataOcid="unknown-patterns"
        />
        <StatCard
          label="Polymorphic Variants"
          value="7"
          severity="critical"
          glowAlert
          dataOcid="polymorphic-variants"
        />
        <StatCard
          label="Evasion Attempts"
          value="41"
          severity="high"
          glowAlert
          dataOcid="evasion-attempts"
        />
        <StatCard
          label="Signature Bypasses"
          value="18"
          severity="high"
          glowAlert
          dataOcid="signature-bypasses"
        />
      </div>

      {/* Three-column: Gauge · Zero-Day · LSTM */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Behavioral Anomaly Gauge */}
        <div
          className="flex flex-col items-center gap-3 rounded border border-border bg-card p-5"
          data-ocid="anomaly-gauge"
        >
          <div className="text-center">
            <h2 className="font-display text-xs font-bold uppercase tracking-widest text-foreground">
              Behavioral Anomaly Index
            </h2>
            <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
              XGBoost: 87% + Random Forest: 91% consensus
            </p>
          </div>
          <AnomalyGauge score={ANOMALY_SCORE} />
          <div className="grid w-full grid-cols-2 gap-2">
            <div className="rounded border border-border bg-muted/30 p-2 text-center">
              <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                XGBoost
              </p>
              <p className="font-display text-lg font-bold text-primary">87%</p>
            </div>
            <div className="rounded border border-border bg-muted/30 p-2 text-center">
              <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                Rnd Forest
              </p>
              <p className="font-display text-lg font-bold text-primary">91%</p>
            </div>
          </div>
        </div>

        {/* Zero-Day Detection */}
        <div
          className={`flex flex-col gap-4 rounded border p-5 ${ZERO_DAY.detected ? "border-destructive/30 bg-card glow-red" : "border-primary/30 bg-card glow-green"}`}
          data-ocid="zeroday-status"
        >
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display text-xs font-bold uppercase tracking-widest text-foreground">
              Zero-Day Detection
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${ZERO_DAY.detected ? "border-destructive/50 bg-destructive/15 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}
            >
              {ZERO_DAY.detected && (
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />
              )}
              {ZERO_DAY.detected ? "DETECTED" : "NOT DETECTED"}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-3">
            {(
              [
                ["Pattern Type", ZERO_DAY.patternType],
                ["Confidence", `${ZERO_DAY.confidence}%`],
                ["Signature", ZERO_DAY.signature],
                ["Detection Method", ZERO_DAY.detectionMethod],
              ] as [string, string][]
            ).map(([lbl, val]) => (
              <div key={lbl} className="flex flex-col gap-0.5">
                <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  {lbl}
                </span>
                <span
                  className={`font-mono text-xs font-semibold ${lbl === "Detection Method" ? "text-primary" : "text-foreground"}`}
                >
                  {val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* LSTM Sequential Detection */}
        <div
          className={`flex flex-col gap-4 rounded border p-5 ${LSTM.detected ? "border-destructive/30 bg-card glow-red" : "border-primary/30 bg-card glow-green"}`}
          data-ocid="lstm-status"
        >
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display text-xs font-bold uppercase tracking-widest text-foreground">
              LSTM Sequential Detection
            </h2>
            {LSTM.detected ? (
              <span className="inline-flex items-center gap-1.5 rounded border border-destructive/50 bg-destructive/15 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-destructive">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />
                DETECTED
              </span>
            ) : (
              <span className="inline-flex items-center rounded border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                CLEAR
              </span>
            )}
          </div>
          {LSTM.detected && (
            <div className="rounded border border-destructive/20 bg-destructive/10 px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-destructive">
                ⚠ STEALTH ATTACK — Low &amp; Slow Pattern
              </p>
            </div>
          )}
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Sequence Length
              </span>
              <span className="font-display text-xl font-bold tabular-nums text-primary">
                {LSTM.sequenceLength.toLocaleString()} events
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Confidence
              </span>
              <span className="font-mono text-sm font-bold text-foreground">
                {LSTM.confidence}%
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Detected Pattern
              </span>
              <span className="font-mono text-[10px] leading-relaxed text-muted-foreground">
                {LSTM.pattern}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Threat Category Chart */}
      <div
        className="rounded border border-border bg-card p-5"
        data-ocid="threat-category-chart"
      >
        <h2 className="mb-4 font-display text-xs font-bold uppercase tracking-widest text-foreground">
          Active Threat Categories
        </h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={THREAT_CATEGORIES}
            margin={{ top: 14, right: 24, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.2 0.04 250)"
              vertical={false}
            />
            <XAxis
              dataKey="categoryName"
              tick={{
                fill: "oklch(0.62 0 0)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{
                fill: "oklch(0.62 0 0)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
              width={30}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ fill: "oklch(0.2 0.04 250 / 0.4)" }}
            />
            <Bar
              dataKey="threatCount"
              radius={[3, 3, 0, 0]}
              label={{
                position: "top",
                fill: "oklch(0.72 0 0)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
              }}
            >
              {THREAT_CATEGORIES.map((entry) => (
                <Cell
                  key={entry.categoryName}
                  fill={
                    CHART_COLORS[entry.categoryName] ?? "oklch(0.62 0.12 250)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* API Call Classification Table */}
      <div
        className="overflow-hidden rounded border border-border bg-card"
        data-ocid="api-call-table"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-xs font-bold uppercase tracking-widest text-foreground">
            API Call Classification
          </h2>
          <span className="font-mono text-[10px] text-muted-foreground">
            <span className="text-destructive">{maliciousCount} malicious</span>
            {" · "}
            <span className="text-yellow-400">
              {suspiciousCount} suspicious
            </span>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {(
                  [
                    ["apiName", "API Name"],
                    ["callCount", "Call Count"],
                    ["classifiedAs", "Classification"],
                  ] as [SortKey, string][]
                ).map(([key, label]) => (
                  <th
                    key={key}
                    className="cursor-pointer select-none px-4 py-2.5 text-left font-mono text-[9px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                    data-ocid={`sort-${key}`}
                  >
                    <button
                      type="button"
                      className="flex items-center gap-0 font-mono text-[9px] uppercase tracking-widest text-inherit hover:text-foreground transition-colors"
                      onClick={() => handleSort(key)}
                    >
                      {label}
                      <SortIcon k={key} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr
                  key={row.apiName}
                  className={rowCls(row.classifiedAs)}
                  data-ocid={`api-row-${row.apiName.toLowerCase()}`}
                >
                  <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-foreground">
                    {row.apiName}
                  </td>
                  <td className="px-4 py-2.5 pr-8 text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                    {row.callCount.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5">
                    <ClassBadge c={row.classifiedAs} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

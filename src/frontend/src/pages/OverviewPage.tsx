import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock,
  Cpu,
  HardDrive,
  MemoryStick,
  Shield,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import SeverityBadge from "../components/SeverityBadge";
import StatCard from "../components/StatCard";
import { useAutoRefresh } from "../hooks/useAutoRefresh";
import type { SeverityLevel } from "../types/api";

// ─── Simulation helpers ──────────────────────────────────────────────────────

function randBetween(min: number, max: number, decimals = 1): number {
  return Number.parseFloat(
    (Math.random() * (max - min) + min).toFixed(decimals),
  );
}

interface EntropyPoint {
  label: string;
  entropy: number;
  alert: number | null;
}

function generateInitialEntropy(): EntropyPoint[] {
  const now = Date.now();
  return Array.from({ length: 60 }, (_, i) => {
    const t = new Date(now - (59 - i) * 4000);
    const label = t.toTimeString().slice(0, 8);
    const entropy = randBetween(42, 68);
    const isSuspicious = entropy > 64;
    return { label, entropy, alert: isSuspicious ? entropy : null };
  });
}

interface SimAlert {
  id: string;
  severity: SeverityLevel;
  timestamp: string;
  message: string;
}

const ALERT_MESSAGES: { severity: SeverityLevel; messages: string[] }[] = [
  {
    severity: "critical",
    messages: [
      "Ransomware signature detected in C:\\Users\\AppData\\Roaming\\svchost.exe",
      "Mass file encryption started — 247 files affected",
      "Shadow copy deletion attempt blocked: vssadmin.exe",
      "Network isolation triggered — attacker C2 traffic blocked",
    ],
  },
  {
    severity: "high",
    messages: [
      "Suspicious file write detected in C:\\Users\\Documents",
      "Privilege escalation attempt via Token Impersonation",
      "Registry write to HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run",
      "High entropy write pattern: 89 files/min velocity",
    ],
  },
  {
    severity: "medium",
    messages: [
      "Unusual API call sequence: CreateFile → ReadFile → WriteFile (loop)",
      "LSTM anomaly score 0.84 exceeds threshold 0.75",
      "Process spawned outside normal call tree: cmd.exe → powershell.exe",
      "Outbound DNS query to known malware C2 domain",
    ],
  },
];

function generateAlerts(): SimAlert[] {
  const all: SimAlert[] = [];
  for (const group of ALERT_MESSAGES) {
    for (const msg of group.messages) {
      const mins = Math.floor(Math.random() * 12);
      const secs = Math.floor(Math.random() * 60);
      const ts = new Date(Date.now() - mins * 60000 - secs * 1000);
      all.push({
        id: `${group.severity}-${msg.slice(0, 12)}`,
        severity: group.severity,
        timestamp: ts.toTimeString().slice(0, 8),
        message: msg,
      });
    }
  }
  return all
    .sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
      return order[a.severity] - order[b.severity];
    })
    .slice(0, 5);
}

// ─── Mini progress bar ───────────────────────────────────────────────────────

interface MiniBarProps {
  label: string;
  value: number;
  color?: "green" | "amber" | "red";
  suffix?: string;
}

function MiniBar({
  label,
  value,
  color = "green",
  suffix = "%",
}: MiniBarProps) {
  const barClass =
    color === "red"
      ? "bg-destructive"
      : color === "amber"
        ? "bg-yellow-400"
        : "bg-primary";
  const textClass =
    color === "red"
      ? "text-destructive"
      : color === "amber"
        ? "text-yellow-400"
        : "text-primary";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        <span
          className={`font-mono text-xs font-bold tabular-nums ${textClass}`}
        >
          {value.toFixed(1)}
          {suffix}
        </span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-700 ${barClass}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );
}

// ─── ML score bar ────────────────────────────────────────────────────────────

interface MLBarProps {
  label: string;
  score: number;
}

function MLBar({ label, score }: MLBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-foreground">{label}</span>
        <span className="font-mono text-sm font-bold tabular-nums text-primary">
          {score}%
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-1000"
          style={{
            width: `${score}%`,
            boxShadow: "0 0 8px oklch(0.72 0.22 142 / 0.6)",
          }}
        />
      </div>
    </div>
  );
}

// ─── System Health Card ───────────────────────────────────────────────────────

interface HealthCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  warnAt: number;
  critAt: number;
  dataOcid: string;
}

function HealthCard({
  icon,
  label,
  value,
  warnAt,
  critAt,
  dataOcid,
}: HealthCardProps) {
  const color = value >= critAt ? "red" : value >= warnAt ? "amber" : "green";
  const borderClass =
    value >= critAt
      ? "border-destructive/30 bg-destructive/5"
      : value >= warnAt
        ? "border-yellow-400/30 bg-yellow-400/5"
        : "border-border bg-card";

  return (
    <div
      data-ocid={dataOcid}
      className={`rounded border p-4 space-y-3 transition-smooth ${borderClass}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={
              value >= critAt
                ? "text-destructive"
                : value >= warnAt
                  ? "text-yellow-400"
                  : "text-primary"
            }
          >
            {icon}
          </span>
          <span className="font-mono text-xs text-foreground">{label}</span>
        </div>
        <span
          className={`font-mono text-xs font-bold ${
            value >= critAt
              ? "text-destructive"
              : value >= warnAt
                ? "text-yellow-400"
                : "text-primary"
          }`}
        >
          {value.toFixed(1)}%
        </span>
      </div>
      <MiniBar label="" value={value} color={color} />
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface SimState {
  entropyHistory: EntropyPoint[];
  entropyScore: number;
  mlXGBoost: number;
  mlRandomForest: number;
  mlLSTM: number;
  totalAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
  mediumAlerts: number;
  activeThreats: number;
  systemStatus: "Active" | "Paused" | "Alert";
  cpuUsage: number;
  memoryUsage: number;
  diskIO: number;
  latencyMs: number;
  alerts: SimAlert[];
}

function generateInitialState(): SimState {
  return {
    entropyHistory: generateInitialEntropy(),
    entropyScore: randBetween(55, 72),
    mlXGBoost: 85,
    mlRandomForest: 92,
    mlLSTM: 78,
    totalAlerts: 47,
    criticalAlerts: 3,
    highAlerts: 11,
    mediumAlerts: 22,
    activeThreats: 3,
    systemStatus: "Alert",
    cpuUsage: randBetween(4, 9, 1),
    memoryUsage: randBetween(38, 52, 1),
    diskIO: randBetween(20, 35, 1),
    latencyMs: randBetween(120, 380, 0),
    alerts: generateAlerts(),
  };
}

export default function OverviewPage() {
  const [sim, setSim] = useState<SimState>(generateInitialState);
  const simRef = useRef(sim);
  useEffect(() => {
    simRef.current = sim;
  }, [sim]);

  const refresh = useCallback(() => {
    setSim((prev) => {
      const now = new Date();
      const label = now.toTimeString().slice(0, 8);
      const newEntropy = randBetween(42, 72);
      const isSuspicious = newEntropy > 65;
      const newPoint: EntropyPoint = {
        label,
        entropy: newEntropy,
        alert: isSuspicious ? newEntropy : null,
      };
      const nextHistory = [...prev.entropyHistory.slice(1), newPoint];

      const entropyScore = Number.parseFloat(newEntropy.toFixed(1));
      const cpuUsage = Math.min(
        9.8,
        Math.max(2, prev.cpuUsage + randBetween(-0.8, 0.8)),
      );
      const memoryUsage = Math.min(
        95,
        Math.max(20, prev.memoryUsage + randBetween(-1, 1.5)),
      );
      const diskIO = Math.min(
        95,
        Math.max(5, prev.diskIO + randBetween(-2, 3)),
      );
      const latencyMs = Math.round(
        Math.max(80, Math.min(490, prev.latencyMs + randBetween(-30, 30, 0))),
      );

      const xgb = Math.round(
        Math.min(99, Math.max(75, prev.mlXGBoost + randBetween(-1, 1, 0))),
      );
      const rf = Math.round(
        Math.min(99, Math.max(80, prev.mlRandomForest + randBetween(-1, 1, 0))),
      );
      const lstm = Math.round(
        Math.min(99, Math.max(65, prev.mlLSTM + randBetween(-1.5, 1.5, 0))),
      );

      return {
        ...prev,
        entropyHistory: nextHistory,
        entropyScore,
        mlXGBoost: xgb,
        mlRandomForest: rf,
        mlLSTM: lstm,
        cpuUsage,
        memoryUsage,
        diskIO,
        latencyMs,
      };
    });
  }, []);

  const { isRefreshing } = useAutoRefresh(refresh, 4000);

  return (
    <div className="space-y-5">
      {/* ── Page header ─────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">
            System Overview
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            Multi-layer AI detection · 4 s live refresh
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            data-ocid="live-badge"
            className="flex items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-2.5 py-1"
          >
            <span
              className={`h-2 w-2 rounded-full bg-primary ${isRefreshing ? "animate-ping" : "animate-pulse"}`}
            />
            <span className="font-mono text-[10px] font-bold tracking-widest text-primary">
              LIVE
            </span>
          </div>
          {sim.activeThreats > 0 && (
            <div
              className="flex items-center gap-2 rounded border border-destructive/40 bg-destructive/10 px-3 py-1.5 glow-red"
              data-ocid="attack-banner"
            >
              <AlertTriangle
                size={13}
                className="text-destructive animate-pulse"
              />
              <span className="font-mono text-xs text-destructive font-semibold">
                ACTIVE ATTACK DETECTED
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── 6 Stat cards ────────────────────────────────── */}
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6"
        data-ocid="stat-cards-row"
      >
        <StatCard
          label="Active Threats"
          value={sim.activeThreats}
          subValue={
            sim.activeThreats > 0
              ? "Immediate action required"
              : "No active threats"
          }
          severity="critical"
          icon={<AlertTriangle size={16} />}
          glowAlert={sim.activeThreats > 0}
          dataOcid="stat-active-threats"
        />
        <StatCard
          label="Entropy Score"
          value={sim.entropyScore.toFixed(1)}
          subValue={
            sim.entropyScore > 64 ? "⚠ ANOMALY DETECTED" : "Within baseline"
          }
          severity={sim.entropyScore > 64 ? "high" : "low"}
          icon={<Zap size={16} />}
          dataOcid="stat-entropy-score"
        />
        <StatCard
          label="ML Confidence"
          value={`${sim.mlXGBoost}%`}
          subValue="XGBoost detection score"
          severity="low"
          icon={<Brain size={16} />}
          dataOcid="stat-ml-score"
        />
        <StatCard
          label="Total Alerts"
          value={sim.totalAlerts}
          subValue={`${sim.criticalAlerts} critical · ${sim.highAlerts} high · ${sim.mediumAlerts} medium`}
          icon={<Activity size={16} />}
          glowAlert={sim.criticalAlerts > 0}
          dataOcid="stat-total-alerts"
        />
        <StatCard
          label="System Status"
          value={sim.systemStatus}
          subValue={
            sim.systemStatus === "Alert"
              ? "Threat response active"
              : "All systems nominal"
          }
          severity={
            sim.systemStatus === "Alert"
              ? "critical"
              : sim.systemStatus === "Active"
                ? "low"
                : "medium"
          }
          icon={<Shield size={16} />}
          glowAlert={sim.systemStatus === "Alert"}
          dataOcid="stat-system-status"
        />
        <StatCard
          label="Detection Latency"
          value={`${sim.latencyMs}ms`}
          subValue={
            sim.latencyMs < 500 ? "✓ Under 500ms SLA" : "⚠ SLA breached"
          }
          severity="low"
          icon={<Clock size={16} />}
          dataOcid="stat-latency"
        />
      </div>

      {/* ── Middle row: Entropy chart + ML models ───────── */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {/* Entropy chart — 2/3 width */}
        <div
          className="col-span-2 rounded border border-border bg-card p-4"
          data-ocid="entropy-chart-panel"
        >
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-foreground">
                Shannon Entropy Timeline
              </h2>
              <p className="font-mono text-[10px] text-muted-foreground">
                Rolling 60-point window · threshold: 65.0 · updated every 4 s
              </p>
            </div>
            <SeverityBadge severity={sim.entropyScore > 64 ? "high" : "low"} />
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart
              data={sim.entropyHistory}
              margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            >
              <XAxis
                dataKey="label"
                tick={false}
                axisLine={{ stroke: "oklch(0.2 0.04 250 / 0.4)" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 65, 75, 100]}
                tick={{
                  fill: "oklch(0.62 0 0)",
                  fontSize: 9,
                  fontFamily: "var(--font-mono)",
                }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.12 0 0)",
                  border: "1px solid oklch(0.2 0.04 250)",
                  borderRadius: 4,
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                }}
                labelFormatter={(v) => `Time: ${v}`}
                labelStyle={{ color: "oklch(0.62 0 0)" }}
                itemStyle={{ color: "oklch(0.72 0.22 142)" }}
                formatter={(value: number) => [
                  `${value.toFixed(2)}`,
                  "Entropy",
                ]}
              />
              <ReferenceLine
                y={65}
                stroke="oklch(0.57 0.24 22 / 0.5)"
                strokeDasharray="4 4"
                label={{
                  value: "THRESHOLD",
                  fill: "oklch(0.57 0.24 22)",
                  fontSize: 9,
                  fontFamily: "var(--font-mono)",
                }}
              />
              <Line
                type="monotone"
                dataKey="entropy"
                stroke="oklch(0.72 0.22 142)"
                strokeWidth={1.5}
                dot={false}
                activeDot={{ r: 3, fill: "oklch(0.72 0.22 142)" }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="alert"
                stroke="oklch(0.57 0.24 22)"
                strokeWidth={0}
                dot={{ fill: "oklch(0.57 0.24 22)", r: 4, strokeWidth: 0 }}
                activeDot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* ML Threat Model Panel — 1/3 width */}
        <div
          className="rounded border border-border bg-card p-4 space-y-4"
          data-ocid="ml-model-panel"
        >
          <div>
            <h2 className="font-display text-sm font-semibold text-foreground">
              ML Threat Models
            </h2>
            <p className="font-mono text-[10px] text-muted-foreground">
              Detection confidence scores
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded border border-border p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Brain size={12} className="text-primary flex-shrink-0" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  XGBoost Model
                </span>
              </div>
              <MLBar label="Detection Score" score={sim.mlXGBoost} />
            </div>

            <div className="rounded border border-border p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Shield size={12} className="text-primary flex-shrink-0" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Random Forest
                </span>
              </div>
              <MLBar label="Detection Score" score={sim.mlRandomForest} />
            </div>

            <div className="rounded border border-border p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={12} className="text-primary flex-shrink-0" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  LSTM Deep Learning
                </span>
              </div>
              <MLBar label="Sequential Anomaly" score={sim.mlLSTM} />
              <p className="font-mono text-[9px] text-muted-foreground">
                Low-and-slow attack detection
              </p>
            </div>
          </div>

          <div className="rounded border border-primary/20 bg-primary/5 px-3 py-2">
            <div className="font-mono text-[9px] text-muted-foreground mb-1">
              COMBINED CONFIDENCE
            </div>
            <div className="font-display text-xl font-bold text-primary">
              {Math.round(
                (sim.mlXGBoost + sim.mlRandomForest + sim.mlLSTM) / 3,
              )}
              %
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom row: System Health + Alert Feed ───────── */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
        {/* System Health — 2/5 */}
        <div
          className="col-span-2 rounded border border-border bg-card p-4 space-y-4"
          data-ocid="system-health-panel"
        >
          <div>
            <h2 className="font-display text-sm font-semibold text-foreground">
              System Health
            </h2>
            <p className="font-mono text-[10px] text-muted-foreground">
              Resource utilization · target &lt;10% CPU
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <HealthCard
              icon={<Cpu size={14} />}
              label="CPU Usage"
              value={sim.cpuUsage}
              warnAt={60}
              critAt={80}
              dataOcid="health-cpu"
            />
            <HealthCard
              icon={<MemoryStick size={14} />}
              label="Memory Usage"
              value={sim.memoryUsage}
              warnAt={70}
              critAt={90}
              dataOcid="health-memory"
            />
            <HealthCard
              icon={<HardDrive size={14} />}
              label="Disk I/O"
              value={sim.diskIO}
              warnAt={60}
              critAt={80}
              dataOcid="health-disk"
            />
          </div>

          <div className="rounded border border-border p-3 space-y-1.5">
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-2">
              Engine Status
            </div>
            {[
              {
                label: "Detection Engine",
                status: "online" as const,
                icon: <Shield size={11} />,
              },
              {
                label: "XGBoost + RF",
                status: "online" as const,
                icon: <Brain size={11} />,
              },
              {
                label: "LSTM Sequential",
                status: "online" as const,
                icon: <Activity size={11} />,
              },
            ].map(({ label, status, icon }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-primary">{icon}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span className="font-mono text-[10px] font-semibold text-primary">
                    {status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Feed — 3/5 */}
        <div
          className="col-span-3 rounded border border-border bg-card p-4 space-y-3"
          data-ocid="alert-feed-panel"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-foreground">
                Live Alert Feed
              </h2>
              <p className="font-mono text-[10px] text-muted-foreground">
                Last 5 detections — sorted by severity
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={12} className="text-primary" />
              <span className="font-mono text-[10px] text-muted-foreground">
                Auto-detecting
              </span>
            </div>
          </div>

          <div className="space-y-2" data-ocid="alert-feed">
            {sim.alerts.map((alert) => (
              <div
                key={alert.id}
                data-ocid={`alert-item-${alert.severity}`}
                className={[
                  "rounded border p-3 transition-smooth",
                  alert.severity === "critical"
                    ? "border-destructive/30 bg-destructive/8"
                    : alert.severity === "high"
                      ? "border-yellow-400/20 bg-yellow-400/5"
                      : "border-border bg-muted/20",
                ].join(" ")}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    <SeverityBadge
                      severity={alert.severity}
                      className="mt-0.5 flex-shrink-0"
                    />
                    <p className="font-mono text-[10px] text-foreground leading-relaxed min-w-0 break-words">
                      {alert.message}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground tabular-nums flex-shrink-0">
                    {alert.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-destructive/60" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  {sim.criticalAlerts} critical
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-yellow-400/60" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  {sim.highAlerts} high
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-muted-foreground/40" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  {sim.mediumAlerts} medium
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">
              Total: {sim.totalAlerts}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

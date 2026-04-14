import { useCallback, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import SeverityBadge from "../components/SeverityBadge";
import StatCard from "../components/StatCard";
import { useAutoRefresh } from "../hooks/useAutoRefresh";
import type { SeverityLevel } from "../types/api";

// ─── helpers ──────────────────────────────────────────────────────────────────

function rand(min: number, max: number) {
  return Math.round(Math.random() * (max - min) + min);
}

const FILE_PATHS = [
  "/var/data/financial_records_2026.db",
  "/home/user/documents/contracts/q1_deal.docx",
  "/etc/ssh/authorized_keys",
  "/var/www/html/config.php",
  "/opt/app/logs/system.log",
  "/home/admin/.bash_history",
  "/var/backup/db_dump_20260413.sql",
  "/tmp/.hidden_payload_x86.elf",
  "/usr/local/bin/cron_updater.sh",
  "/data/sensitive/employee_records.csv",
];

interface EntropyBar {
  hour: string;
  spike_value: number;
  file_path: string;
}

function generateEntropyData(): EntropyBar[] {
  const now = Date.now();
  return Array.from({ length: 24 }, (_, i) => {
    const spike = rand(0, 100);
    const ts = new Date(now - (23 - i) * 3_600_000);
    return {
      hour: `${String(ts.getHours()).padStart(2, "0")}:00`,
      spike_value: spike,
      file_path: FILE_PATHS[i % FILE_PATHS.length],
    };
  });
}

interface FileEvent {
  id: string;
  timestamp: string;
  file_path: string;
  action: "write" | "read" | "encrypt" | "delete";
  severity: SeverityLevel;
}

const FILE_ACTIONS: FileEvent["action"][] = [
  "write",
  "read",
  "encrypt",
  "delete",
];
const SEVERITIES: SeverityLevel[] = ["critical", "high", "medium", "low"];

function generateFileEvents(): FileEvent[] {
  const now = Date.now();
  return Array.from({ length: 10 }, (_, i) => {
    const ts = new Date(now - i * 12_000 - rand(0, 5000));
    const action = FILE_ACTIONS[rand(0, FILE_ACTIONS.length - 1)];
    const sev = action === "encrypt" ? "critical" : SEVERITIES[rand(0, 3)];
    return {
      id: `evt-${i}`,
      timestamp: ts.toISOString().replace("T", " ").slice(0, 19),
      file_path: FILE_PATHS[i % FILE_PATHS.length],
      action,
      severity: sev,
    };
  });
}

// ─── static data ─────────────────────────────────────────────────────────────

const GANTT_DATA = [
  { name: "Detection", start: 0, duration: 2, status: "completed" },
  { name: "Escalation", start: 2, duration: 8, status: "completed" },
  { name: "Stalling", start: 10, duration: 23, status: "active" },
  { name: "Isolation", start: 33, duration: 15, status: "pending" },
];

const SEVERITY_DIST = [
  { name: "Critical", value: 14, color: "#ef4444" },
  { name: "High", value: 27, color: "#f97316" },
  { name: "Medium", value: 45, color: "#eab308" },
  { name: "Low", value: 63, color: "#22c55e" },
];

const PHASE_COLOR: Record<string, string> = {
  completed: "#3b82f6",
  active: "#22c55e",
  pending: "#6b7280",
};

// ─── custom tooltips ──────────────────────────────────────────────────────────

interface ETProps {
  active?: boolean;
  payload?: Array<{ payload: EntropyBar }>;
}
function EntropyTooltip({ active, payload }: ETProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const color =
    d.spike_value > 85 ? "#ef4444" : d.spike_value > 70 ? "#eab308" : "#22c55e";
  return (
    <div className="rounded border border-border bg-popover px-3 py-2 text-xs font-mono shadow-lg">
      <p className="text-muted-foreground mb-0.5">{d.hour}</p>
      <p style={{ color }}>
        ENTROPY: <span className="font-bold">{d.spike_value}</span>
      </p>
      <p className="text-muted-foreground mt-1 max-w-[200px] truncate">
        {d.file_path}
      </p>
    </div>
  );
}

interface GTProps {
  active?: boolean;
  payload?: Array<{
    payload: { name: string; duration: number; status: string };
  }>;
}
function GanttTooltip({ active, payload }: GTProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded border border-border bg-popover px-3 py-2 text-xs font-mono shadow-lg">
      <p className="text-foreground font-bold">{d.name}</p>
      <p className="text-muted-foreground uppercase">
        {d.duration} min — {d.status}
      </p>
    </div>
  );
}

interface PTProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
}
function PieTooltip({ active, payload }: PTProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded border border-border bg-popover px-3 py-2 text-xs font-mono shadow-lg">
      <p className="text-foreground font-bold">{payload[0].name}</p>
      <p className="text-muted-foreground">{payload[0].value} alerts</p>
    </div>
  );
}

// ─── shared section title ─────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 border-l-2 border-primary pl-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
      {children}
    </h2>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function ForensicPage() {
  const [entropyData, setEntropyData] =
    useState<EntropyBar[]>(generateEntropyData);
  const [fileEvents, setFileEvents] = useState<FileEvent[]>(generateFileEvents);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => {
    setEntropyData(generateEntropyData());
    setFileEvents(generateFileEvents());
    setTick((t) => t + 1);
  }, []);

  const { isRefreshing, lastRefreshed } = useAutoRefresh(refresh, 4000);

  const detectionLatency = 320 + (tick % 5) * 9;
  const stallingDuration = 23 + Math.floor(tick / 3);
  const dataProtected = Math.min(94 + (tick % 4), 97);

  return (
    <div className="min-h-screen bg-background p-6" data-ocid="forensic-page">
      {/* header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-mono text-xl font-bold tracking-tight text-foreground">
            Forensic Analysis
          </h1>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Real-time attack forensics &amp; event timeline
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            aria-busy={isRefreshing}
            aria-label={isRefreshing ? "Refreshing data" : "Data live"}
            className={[
              "inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors",
              isRefreshing
                ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-400"
                : "border-primary/30 bg-primary/10 text-primary",
            ].join(" ")}
          >
            <span
              className={[
                "h-1.5 w-1.5 rounded-full",
                isRefreshing ? "animate-pulse bg-yellow-400" : "bg-primary",
              ].join(" ")}
            />
            {isRefreshing ? "Refreshing…" : "Live · 4s"}
          </span>
          {lastRefreshed && (
            <span className="font-mono text-[10px] text-muted-foreground">
              {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* ── Attack Progress Metrics ── */}
      <section className="mb-8" data-ocid="forensic-metrics">
        <SectionTitle>Attack Progress Metrics</SectionTitle>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Detection Latency"
            value={`${detectionLatency}ms`}
            subValue="Shannon entropy trigger → process suspend"
            severity="low"
            dataOcid="metric-detection-latency"
          />
          <StatCard
            label="Stalling Duration"
            value={`${stallingDuration} min`}
            subValue="AI tarpitting active — Llama 3 negotiation"
            severity="medium"
            dataOcid="metric-stalling-duration"
          />
          <StatCard
            label="Data Protected"
            value={`${dataProtected}%`}
            subValue={`${Math.round(dataProtected * 2.3)}K files quarantined`}
            severity="low"
            dataOcid="metric-data-protected"
          />
        </div>
      </section>

      {/* ── Entropy Spike Timeline ── */}
      <section
        className="mb-8 rounded border border-border bg-card p-4"
        data-ocid="forensic-entropy"
      >
        <SectionTitle>Entropy Spike Timeline — Last 24 Hours</SectionTitle>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={entropyData}
            margin={{ top: 4, right: 8, left: -10, bottom: 0 }}
          >
            <XAxis
              dataKey="hour"
              tick={{
                fill: "hsl(var(--muted-foreground))",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
              }}
              tickLine={false}
              axisLine={{ stroke: "hsl(var(--border))" }}
              interval={3}
            />
            <YAxis
              tick={{
                fill: "hsl(var(--muted-foreground))",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
              }}
              tickLine={false}
              axisLine={{ stroke: "hsl(var(--border))" }}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              content={<EntropyTooltip />}
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
            />
            <Bar dataKey="spike_value" radius={[2, 2, 0, 0]} maxBarSize={18}>
              {entropyData.map((entry) => (
                <Cell
                  key={`ec-${entry.hour}`}
                  fill={
                    entry.spike_value > 85
                      ? "#ef4444"
                      : entry.spike_value > 70
                        ? "#eab308"
                        : "#22c55e"
                  }
                  fillOpacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-2 flex items-center gap-4 font-mono text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-destructive" />{" "}
            Critical (&gt;85)
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-yellow-400" />{" "}
            Warning (&gt;70)
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-primary" />{" "}
            Normal
          </span>
        </div>
      </section>

      {/* ── Gantt + Pie ── */}
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Attack Phase Gantt */}
        <section
          className="rounded border border-border bg-card p-4"
          data-ocid="forensic-gantt"
        >
          <SectionTitle>Attack Phase Timeline</SectionTitle>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              layout="vertical"
              data={GANTT_DATA}
              margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
              barCategoryGap="30%"
            >
              <XAxis
                type="number"
                tick={{
                  fill: "hsl(var(--muted-foreground))",
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                }}
                tickLine={false}
                axisLine={{ stroke: "hsl(var(--border))" }}
                unit=" min"
              />
              <YAxis
                type="category"
                dataKey="name"
                width={76}
                tick={{
                  fill: "hsl(var(--foreground))",
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={<GanttTooltip />}
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
              />
              {/* invisible spacer bar */}
              <Bar
                dataKey="start"
                stackId="g"
                fill="transparent"
                isAnimationActive={false}
              />
              {/* visible duration bar */}
              <Bar
                dataKey="duration"
                stackId="g"
                radius={[0, 3, 3, 0]}
                maxBarSize={22}
              >
                {GANTT_DATA.map((entry) => (
                  <Cell
                    key={`gc-${entry.name}`}
                    fill={PHASE_COLOR[entry.status]}
                    fillOpacity={entry.status === "pending" ? 0.35 : 0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <span
                className="inline-block h-2 w-2 rounded-sm"
                style={{ background: "#3b82f6" }}
              />
              Completed
            </span>
            <span className="flex items-center gap-1">
              <span
                className="inline-block h-2 w-2 rounded-sm"
                style={{ background: "#22c55e" }}
              />
              Active
            </span>
            <span className="flex items-center gap-1">
              <span
                className="inline-block h-2 w-2 rounded-sm opacity-40"
                style={{ background: "#6b7280" }}
              />
              Pending
            </span>
          </div>
        </section>

        {/* Alert Severity Pie */}
        <section
          className="rounded border border-border bg-card p-4"
          data-ocid="forensic-severity-pie"
        >
          <SectionTitle>Alert Severity Distribution</SectionTitle>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={SEVERITY_DIST}
                cx="50%"
                cy="47%"
                outerRadius={72}
                innerRadius={36}
                dataKey="value"
                paddingAngle={2}
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={{
                  stroke: "hsl(var(--muted-foreground))",
                  strokeWidth: 0.8,
                }}
              >
                {SEVERITY_DIST.map((entry) => (
                  <Cell
                    key={`pc-${entry.name}`}
                    fill={entry.color}
                    fillOpacity={0.85}
                  />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "10px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* ── File Activity Feed ── */}
      <section
        className="rounded border border-border bg-card"
        data-ocid="forensic-file-feed"
      >
        <div className="border-b border-border px-4 py-3">
          <SectionTitle>Suspicious File Activity — Last 10 Events</SectionTitle>
        </div>
        <div className="max-h-[340px] overflow-y-auto">
          <table className="w-full text-xs" data-ocid="forensic-file-table">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border">
                {["Timestamp", "File Path", "Action", "Severity"].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-2 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fileEvents.map((evt) => (
                <tr
                  key={evt.id}
                  data-ocid={`file-row-${evt.id}`}
                  className={[
                    "border-b border-border/50 transition-colors hover:bg-muted/20",
                    evt.severity === "critical"
                      ? "border-l-2 border-l-destructive"
                      : "border-l-2 border-l-transparent",
                  ].join(" ")}
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
                    {evt.timestamp}
                  </td>
                  <td className="max-w-[220px] px-4 py-2.5 font-mono text-[11px] text-foreground">
                    <span className="block truncate" title={evt.file_path}>
                      {evt.file_path}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={[
                        "inline-flex rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                        evt.action === "encrypt"
                          ? "border-destructive/40 bg-destructive/10 text-destructive"
                          : evt.action === "delete"
                            ? "border-orange-500/40 bg-orange-500/10 text-orange-400"
                            : evt.action === "write"
                              ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-400"
                              : "border-primary/30 bg-primary/10 text-primary",
                      ].join(" ")}
                    >
                      {evt.action}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <SeverityBadge severity={evt.severity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

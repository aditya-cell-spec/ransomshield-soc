import {
  CheckCircle,
  Circle,
  Clock,
  Network,
  Shield,
  SkipForward,
  Wifi,
  WifiOff,
  XCircle,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import StatCard from "../components/StatCard";
import {
  useAttackProgressMetrics,
  useResponseActions,
} from "../hooks/useBackend";
import type { ResponseAction } from "../types/api";

// ─── Golden Hour Timer ────────────────────────────────────────────────────────

const GOLDEN_HOUR_SECONDS = 3600;
const INITIAL_ELAPSED = 780; // 13 minutes elapsed at page load

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

function GoldenHourTimer() {
  const [elapsed, setElapsed] = useState(INITIAL_ELAPSED);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setElapsed((e) => Math.min(e + 1, GOLDEN_HOUR_SECONDS));
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const remaining = GOLDEN_HOUR_SECONDS - elapsed;
  const pctConsumed = (elapsed / GOLDEN_HOUR_SECONDS) * 100;

  const isGreen = remaining > 1800;
  const isAmber = remaining > 600 && remaining <= 1800;
  const isRed = remaining <= 600;

  const timerColor = isGreen
    ? "text-primary"
    : isAmber
      ? "text-yellow-400"
      : "text-destructive";
  const barColor = isGreen
    ? "bg-primary"
    : isAmber
      ? "bg-yellow-400"
      : "bg-destructive";
  const glowClass = isGreen ? "glow-green" : isRed ? "glow-red" : "";
  const borderColor = isGreen
    ? "border-primary/40"
    : isAmber
      ? "border-yellow-500/40"
      : "border-destructive/40";

  return (
    <div
      className={`rounded border bg-card p-5 ${borderColor} ${glowClass}`}
      data-ocid="golden-hour-timer"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock size={14} className={timerColor} />
            <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
              GOLDEN HOUR REMAINING
            </span>
          </div>
          <div
            className={`font-mono text-6xl font-bold tabular-nums leading-none ${timerColor}`}
            aria-label={`Golden hour remaining: ${formatTime(remaining)}`}
          >
            {formatTime(remaining)}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[9px] uppercase text-muted-foreground mb-1">
            STATUS
          </div>
          <div
            className={`font-mono text-xs font-bold ${timerColor} uppercase`}
          >
            {isRed ? "⚠ CRITICAL" : isAmber ? "⚡ WARNING" : "✓ ACTIVE"}
          </div>
          <div className="font-mono text-[10px] text-muted-foreground mt-1">
            {pctConsumed.toFixed(1)}% consumed
          </div>
        </div>
      </div>

      <p className="font-mono text-[11px] text-muted-foreground mb-4">
        Attack stalling active —{" "}
        <span className="text-primary font-semibold">
          300% delay multiplier
        </span>{" "}
        engaged. Admin action window open.
      </p>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="relative h-3 overflow-hidden rounded-full bg-muted">
          <div
            className={`absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ${barColor}`}
            style={{ width: `${pctConsumed}%` }}
          />
        </div>
        <div className="flex justify-between font-mono text-[9px] text-muted-foreground">
          <span>ATTACK DETECTED</span>
          <span>ELAPSED: {formatTime(elapsed)}</span>
          <span>WINDOW CLOSES</span>
        </div>
      </div>
    </div>
  );
}

// ─── Attack Stalling Stats ─────────────────────────────────────────────────────

function StallingStats() {
  const { data: progress } = useAttackProgressMetrics();
  const gainedMin = Math.floor((progress?.timeStalled ?? 2820) / 60);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <StatCard
        label="Attack Delay Factor"
        value="3.00x"
        subValue="300% stall multiplier"
        severity="low"
        icon={<SkipForward size={16} />}
        dataOcid="stat-delay-factor"
      />
      <StatCard
        label="Time Gained"
        value={`+${gainedMin} min`}
        subValue="vs. unmitigated attack"
        severity="low"
        icon={<Clock size={16} />}
        dataOcid="stat-time-gained"
      />
      <StatCard
        label="Attack Duration"
        value="~62 min"
        subValue="Original ~15min → Stalled ~62min"
        severity="medium"
        icon={<Zap size={16} />}
        dataOcid="stat-stalled-duration"
      />
    </div>
  );
}

// ─── Admin Action Checklist ────────────────────────────────────────────────────

interface ChecklistItem {
  id: string;
  label: string;
  initialDone: boolean;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: "c1",
    label: "Isolate affected system from network",
    initialDone: true,
  },
  { id: "c2", label: "Kill malicious process tree", initialDone: true },
  { id: "c3", label: "Create emergency data backup", initialDone: false },
  { id: "c4", label: "Notify incident response team", initialDone: false },
  { id: "c5", label: "Preserve forensic evidence", initialDone: false },
  { id: "c6", label: "Begin system recovery", initialDone: false },
];

function AdminChecklist() {
  const [items, setItems] = useState<
    Record<string, { done: boolean; ts: string }>
  >(() => {
    const now = new Date();
    const fmt = (d: Date) =>
      d.toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    return Object.fromEntries(
      CHECKLIST_ITEMS.map((it) => [
        it.id,
        {
          done: it.initialDone,
          ts: it.initialDone ? fmt(new Date(now.getTime() - 600000)) : "",
        },
      ]),
    );
  });

  const completedCount = Object.values(items).filter((v) => v.done).length;

  function toggle(id: string) {
    setItems((prev) => {
      const current = prev[id];
      return {
        ...prev,
        [id]: {
          done: !current.done,
          ts: !current.done
            ? new Date().toLocaleTimeString("en-US", { hour12: false })
            : "",
        },
      };
    });
  }

  return (
    <div
      className="rounded border border-border bg-card p-4"
      data-ocid="admin-checklist"
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield size={14} className="text-primary" />
        <h2 className="font-display text-sm font-semibold text-foreground tracking-wider uppercase">
          INCIDENT RESPONSE CHECKLIST
        </h2>
        <span className="ml-auto font-mono text-[10px] font-bold text-muted-foreground">
          <span
            className={
              completedCount === CHECKLIST_ITEMS.length
                ? "text-primary"
                : "text-yellow-400"
            }
          >
            {completedCount}/{CHECKLIST_ITEMS.length}
          </span>{" "}
          COMPLETE
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative h-1.5 overflow-hidden rounded-full bg-muted mb-4">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-500"
          style={{
            width: `${(completedCount / CHECKLIST_ITEMS.length) * 100}%`,
          }}
        />
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS.map((item) => {
          const state = items[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={[
                "w-full flex items-center gap-3 rounded border px-3 py-2.5 text-left transition-smooth cursor-pointer",
                state.done
                  ? "border-primary/25 bg-primary/5"
                  : "border-border bg-background hover:border-primary/30 hover:bg-primary/3",
              ].join(" ")}
              data-ocid={`checklist-${item.id}`}
            >
              {state.done ? (
                <CheckCircle size={15} className="shrink-0 text-primary" />
              ) : (
                <Circle size={15} className="shrink-0 text-muted-foreground" />
              )}
              <span
                className={[
                  "flex-1 font-mono text-xs min-w-0",
                  state.done
                    ? "line-through text-muted-foreground"
                    : "text-foreground",
                ].join(" ")}
              >
                {item.label}
              </span>
              {state.done && state.ts && (
                <span className="shrink-0 font-mono text-[9px] text-primary/70">
                  ✓ {state.ts}
                </span>
              )}
              {!state.done && (
                <span className="shrink-0 font-mono text-[9px] uppercase text-yellow-400/70 border border-yellow-500/30 rounded px-1 py-0.5">
                  PENDING
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Network Isolation Toggle ─────────────────────────────────────────────────

function NetworkIsolationCard() {
  const [isolated, setIsolated] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function handleToggleRequest() {
    setShowConfirm(true);
  }

  function confirmToggle() {
    setIsolated((v) => !v);
    setShowConfirm(false);
  }

  return (
    <div
      className="rounded border border-border bg-card p-4 space-y-4"
      data-ocid="network-isolation-card"
    >
      <div className="flex items-center gap-2">
        <Network size={14} className="text-primary" />
        <h2 className="font-display text-sm font-semibold text-foreground uppercase tracking-wider">
          NETWORK ISOLATION
        </h2>
      </div>

      {/* Status display */}
      <div
        className={[
          "flex items-center justify-between rounded border p-4",
          isolated
            ? "border-destructive/40 bg-destructive/10 glow-red"
            : "border-primary/30 bg-primary/5 glow-green",
        ].join(" ")}
      >
        <div className="flex items-center gap-3">
          {isolated ? (
            <WifiOff size={24} className="text-destructive" />
          ) : (
            <Wifi size={24} className="text-primary" />
          )}
          <div>
            <div
              className={`font-mono text-lg font-bold uppercase ${isolated ? "text-destructive" : "text-primary"}`}
            >
              {isolated ? "ISOLATED" : "CONNECTED"}
            </div>
            <div className="font-mono text-[10px] text-muted-foreground">
              {isolated
                ? "Network adapter blocked"
                : "192.168.1.54 — active connection"}
            </div>
          </div>
        </div>
        {/* Toggle switch visual */}
        <div
          className={[
            "relative w-12 h-6 rounded-full transition-smooth cursor-pointer border",
            isolated
              ? "bg-destructive/30 border-destructive/50"
              : "bg-primary/20 border-primary/40",
          ].join(" ")}
          aria-label={isolated ? "Network isolated" : "Network connected"}
        >
          <div
            className={[
              "absolute top-0.5 w-5 h-5 rounded-full transition-smooth",
              isolated ? "left-6 bg-destructive" : "left-0.5 bg-primary",
            ].join(" ")}
          />
        </div>
      </div>

      {/* Action button */}
      <button
        type="button"
        onClick={handleToggleRequest}
        className={[
          "w-full rounded border py-2.5 font-mono text-xs font-bold uppercase tracking-widest transition-smooth",
          isolated
            ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
            : "border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20",
        ].join(" ")}
        data-ocid="network-isolation-btn"
      >
        {isolated ? "⟵ RESTORE NETWORK" : "⚡ ISOLATE NETWORK"}
      </button>

      {/* Inline confirmation modal */}
      {showConfirm && (
        <div className="rounded border border-yellow-500/40 bg-yellow-500/10 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Zap size={13} className="text-yellow-400" />
            <span className="font-mono text-xs font-bold text-yellow-400 uppercase">
              CONFIRM ACTION
            </span>
          </div>
          <p className="font-mono text-[11px] text-muted-foreground">
            {isolated
              ? "Restore network connectivity to 192.168.1.54? This may re-expose the system to attack."
              : "Isolate 192.168.1.54 from network? All connections will be terminated immediately."}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={confirmToggle}
              className="flex-1 rounded border border-destructive/50 bg-destructive/15 px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-destructive hover:bg-destructive/25 transition-smooth"
              data-ocid="confirm-isolation-yes"
            >
              CONFIRM
            </button>
            <button
              type="button"
              onClick={() => setShowConfirm(false)}
              className="flex-1 rounded border border-border px-3 py-1.5 font-mono text-[11px] uppercase text-muted-foreground hover:text-foreground transition-smooth"
              data-ocid="confirm-isolation-cancel"
            >
              CANCEL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Suspended Processes ──────────────────────────────────────────────────────

interface SuspendedProcess {
  pid: number;
  name: string;
  memoryMb: string;
}

const SUSPENDED_PROCESSES: SuspendedProcess[] = [
  { pid: 4892, name: "svchost.exe.malware", memoryMb: "847 MB" },
  { pid: 7341, name: "enc_worker.exe", memoryMb: "2.1 GB" },
  { pid: 3156, name: "shadow_delete.bat", memoryMb: "45 MB" },
  { pid: 6024, name: "key_logger.dll", memoryMb: "112 MB" },
];

function SuspendedProcessTable() {
  return (
    <div
      className="rounded border border-border bg-card p-4"
      data-ocid="suspended-processes"
    >
      <div className="flex items-center gap-2 mb-4">
        <XCircle size={14} className="text-destructive" />
        <h2 className="font-display text-sm font-semibold text-foreground uppercase tracking-wider">
          PROCESS SUSPENSION LOG
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border">
              {["PID", "Process Name", "Memory Impact", "Status"].map((h) => (
                <th
                  key={h}
                  className="pb-2 pr-4 font-mono text-[9px] uppercase text-muted-foreground"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SUSPENDED_PROCESSES.map((proc) => (
              <tr
                key={proc.pid}
                className="border-b border-border/50 hover:bg-muted/20 transition-smooth"
                data-ocid={`proc-${proc.pid}`}
              >
                <td className="py-2 pr-4 font-mono text-xs text-primary tabular-nums">
                  {proc.pid}
                </td>
                <td className="py-2 pr-4 font-mono text-xs text-foreground min-w-0">
                  <span className="truncate block max-w-[160px]">
                    {proc.name}
                  </span>
                </td>
                <td className="py-2 pr-4 font-mono text-xs text-yellow-400 tabular-nums">
                  {proc.memoryMb}
                </td>
                <td className="py-2">
                  <span className="rounded border border-destructive/40 bg-destructive/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-destructive">
                    SUSPENDED
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 border-t border-border pt-3 flex items-center justify-between">
        <span className="font-mono text-[10px] text-muted-foreground">
          TOTAL:{" "}
          <span className="text-destructive font-bold">
            {SUSPENDED_PROCESSES.length} processes suspended
          </span>
        </span>
        <span className="font-mono text-[9px] text-muted-foreground">
          AUTO-SUSPENDED BY AI ENGINE
        </span>
      </div>
    </div>
  );
}

// ─── Automated Response Action Log ───────────────────────────────────────────

type ActionType = ResponseAction["actionType"];

const ACTION_TYPE_MAP: Record<ActionType, { label: string; color: string }> = {
  process_suspend: {
    label: "PROC_SUSPEND",
    color: "text-destructive border-destructive/30 bg-destructive/10",
  },
  network_isolate: {
    label: "NET_ISOLATE",
    color: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  },
  file_quarantine: {
    label: "QUARANTINE",
    color: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
  },
  ai_deception: {
    label: "AI_DECEPTION",
    color: "text-primary border-primary/30 bg-primary/10",
  },
  admin_alert: {
    label: "ADMIN_ALERT",
    color: "text-secondary border-secondary/30 bg-secondary/10",
  },
};

interface SimulatedLogRow {
  time: string;
  actionType: ActionType;
  target: string;
  status: ResponseAction["status"];
}

const SIMULATED_LOG: SimulatedLogRow[] = [
  {
    time: "14:52:07",
    actionType: "process_suspend",
    target: "pid:4892",
    status: "executed",
  },
  {
    time: "14:52:09",
    actionType: "ai_deception",
    target: "c2:channel:7841",
    status: "executed",
  },
  {
    time: "14:52:11",
    actionType: "file_quarantine",
    target: "/tmp/payload_stage2.bin",
    status: "executed",
  },
  {
    time: "14:52:14",
    actionType: "admin_alert",
    target: "admin@company.com",
    status: "executed",
  },
  {
    time: "14:52:20",
    actionType: "process_suspend",
    target: "pid:7341",
    status: "executed",
  },
  {
    time: "14:52:22",
    actionType: "file_quarantine",
    target: "/windows/temp/enc.dll",
    status: "executed",
  },
  {
    time: "14:52:31",
    actionType: "ai_deception",
    target: "ransom_negotiation:loop_2",
    status: "executed",
  },
  {
    time: "14:52:38",
    actionType: "network_isolate",
    target: "adapter:eth0",
    status: "pending",
  },
  {
    time: "14:52:45",
    actionType: "process_suspend",
    target: "pid:3156",
    status: "executed",
  },
  {
    time: "14:52:51",
    actionType: "file_quarantine",
    target: "/critical/docs → backup:snap01",
    status: "executed",
  },
  {
    time: "14:52:59",
    actionType: "admin_alert",
    target: "soc-team@company.com",
    status: "executed",
  },
  {
    time: "14:53:03",
    actionType: "ai_deception",
    target: "fake_key_exchange:session_7841",
    status: "pending",
  },
  {
    time: "14:53:10",
    actionType: "network_isolate",
    target: "vlan:192.168.1.0/24",
    status: "failed",
  },
];

const STATUS_CONFIG: Record<
  ResponseAction["status"],
  { label: string; color: string; icon: typeof CheckCircle }
> = {
  executed: {
    label: "SUCCESS",
    color: "text-primary border-primary/30 bg-primary/10",
    icon: CheckCircle,
  },
  pending: {
    label: "PENDING",
    color: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
    icon: Clock,
  },
  failed: {
    label: "FAILED",
    color: "text-destructive border-destructive/30 bg-destructive/10",
    icon: XCircle,
  },
  reverted: {
    label: "REVERTED",
    color: "text-muted-foreground border-border bg-muted/20",
    icon: Shield,
  },
};

function ActionTypeBadge({ type }: { type: ActionType }) {
  const { label, color } = ACTION_TYPE_MAP[type];
  return (
    <span
      className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${color}`}
    >
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: ResponseAction["status"] }) {
  const { label, color, icon: Icon } = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${color}`}
    >
      <Icon size={9} />
      {label}
    </span>
  );
}

function AutoResponseLog() {
  const { data: backendActions } = useResponseActions();
  const rows: SimulatedLogRow[] = backendActions
    ? backendActions.map((a) => ({
        time: new Date(
          Number(a.timestamp / BigInt(1_000_000)),
        ).toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        actionType: a.actionType,
        target: a.target,
        status: a.status,
      }))
    : SIMULATED_LOG;

  return (
    <div
      className="rounded border border-border bg-card p-4"
      data-ocid="auto-response-log"
    >
      <div className="flex items-center gap-2 mb-4">
        <Zap size={14} className="text-primary" />
        <h2 className="font-display text-sm font-semibold text-foreground uppercase tracking-wider">
          AUTOMATED RESPONSE ACTIONS
        </h2>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground">
          {rows.length} actions logged
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="border-b border-border">
              {["Time", "Action Type", "Target", "Status"].map((h) => (
                <th
                  key={h}
                  className="pb-2 pr-4 font-mono text-[9px] uppercase text-muted-foreground last:pr-0"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={`${row.time}-${i}`}
                className={[
                  "border-b border-border/40 transition-smooth",
                  row.status === "pending"
                    ? "bg-yellow-500/3"
                    : row.status === "failed"
                      ? "bg-destructive/3"
                      : "hover:bg-muted/20",
                ].join(" ")}
                data-ocid={`log-row-${i}`}
              >
                <td className="py-1.5 pr-4 font-mono text-[10px] text-muted-foreground tabular-nums whitespace-nowrap">
                  {row.time}
                </td>
                <td className="py-1.5 pr-4">
                  <ActionTypeBadge type={row.actionType} />
                </td>
                <td className="py-1.5 pr-4 font-mono text-[10px] text-foreground min-w-0 max-w-[200px]">
                  <span className="truncate block">{row.target}</span>
                </td>
                <td className="py-1.5">
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ResponsePage() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="font-display text-lg font-bold text-foreground tracking-wide uppercase">
          Response Center
        </h1>
        <p className="font-mono text-xs text-muted-foreground">
          Golden hour countdown · automated response · admin checklist · process
          suspension
        </p>
      </div>

      {/* Golden Hour Hero Timer */}
      <GoldenHourTimer />

      {/* Attack Stalling Stats */}
      <StallingStats />

      {/* Checklist + Network Isolation (2-col) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AdminChecklist />
        <NetworkIsolationCard />
      </div>

      {/* Suspended Processes */}
      <SuspendedProcessTable />

      {/* Automated Response Log */}
      <AutoResponseLog />
    </div>
  );
}

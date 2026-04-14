import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Brain,
  Clock,
  Database,
  LayoutDashboard,
  MessageSquareCode,
  RefreshCw,
  Shield,
  ShieldAlert,
  Wifi,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAutoRefresh } from "../hooks/useAutoRefresh";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  dataOcid: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    path: "/overview",
    icon: <LayoutDashboard size={16} />,
    dataOcid: "nav-overview",
  },
  {
    label: "Forensic Analysis",
    path: "/forensics",
    icon: <Activity size={16} />,
    dataOcid: "nav-forensics",
  },
  {
    label: "AI Console",
    path: "/deception",
    icon: <MessageSquareCode size={16} />,
    dataOcid: "nav-deception",
  },
  {
    label: "Threat Intel",
    path: "/threats",
    icon: <AlertTriangle size={16} />,
    dataOcid: "nav-threats",
  },
  {
    label: "Response Center",
    path: "/response",
    icon: <ShieldAlert size={16} />,
    dataOcid: "nav-response",
  },
  {
    label: "Telemetry Logs",
    path: "/telemetry",
    icon: <Database size={16} />,
    dataOcid: "nav-telemetry",
  },
];

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono text-xs text-muted-foreground tabular-nums">
      {time.toISOString().replace("T", " ").slice(0, 19)} UTC
    </span>
  );
}

function RefreshIndicator() {
  const [spinning, setSpinning] = useState(false);
  useAutoRefresh(() => {
    setSpinning(true);
    setTimeout(() => setSpinning(false), 600);
  }, 4000);
  return (
    <div className="flex items-center gap-1.5" data-ocid="refresh-indicator">
      <RefreshCw
        size={12}
        className={`text-primary transition-transform duration-500 ${spinning ? "rotate-180" : ""}`}
      />
      <span className="font-mono text-xs text-primary">LIVE</span>
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
      </span>
    </div>
  );
}

export default function Layout() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="flex w-56 flex-col border-r border-border bg-card">
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 border-b border-border px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-primary/10 glow-green">
            <Shield size={15} className="text-primary" />
          </div>
          <div>
            <div className="font-display text-sm font-bold leading-none text-primary">
              RansomShield
            </div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              SOC Platform
            </div>
          </div>
        </div>

        {/* Network status pill */}
        <div className="px-3 py-2">
          <div className="flex items-center gap-2 rounded border border-primary/20 bg-primary/5 px-2.5 py-1.5">
            <Wifi size={11} className="text-primary" />
            <span className="font-mono text-[10px] text-primary">
              MONITORING ACTIVE
            </span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-2 py-1" data-ocid="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-ocid={item.dataOcid}
                className={[
                  "mb-0.5 flex items-center gap-2.5 rounded px-3 py-2 text-sm transition-smooth",
                  isActive
                    ? "bg-primary/10 text-primary glow-green"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                ].join(" ")}
              >
                <span className={isActive ? "text-primary" : ""}>
                  {item.icon}
                </span>
                <span className="font-display text-xs">{item.label}</span>
                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary shadow-glow-sm" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom status */}
        <div className="border-t border-border px-3 py-3">
          <div className="flex items-center gap-1.5">
            <Brain size={11} className="text-secondary" />
            <span className="font-mono text-[10px] text-muted-foreground">
              AI ENGINE ONLINE
            </span>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top navbar */}
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-5">
          <div className="flex items-center gap-3">
            <AlertTriangle size={13} className="text-destructive" />
            <span className="font-mono text-xs text-destructive">
              THREAT MONITORING ENGAGED
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="font-mono text-xs text-muted-foreground">
              Detection Latency: <span className="text-primary">&lt;500ms</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <RefreshIndicator />
            <span className="h-3 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              <Clock size={11} className="text-muted-foreground" />
              <LiveClock />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main
          className="flex-1 overflow-auto bg-background p-5"
          data-ocid="main-content"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

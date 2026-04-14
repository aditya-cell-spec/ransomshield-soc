import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Download,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import SeverityBadge from "../components/SeverityBadge";
import { useAutoRefresh } from "../hooks/useAutoRefresh";
import type { SeverityLevel, TelemetryEvent } from "../types/api";

// ─── Simulated data ─────────────────────────────────────────────────────────

type EventStatus = "benign" | "suspicious" | "malicious" | "blocked";
type EventCategory = "file_activity" | "api_call" | "network_event";

interface ExtendedTelemetryEvent extends TelemetryEvent {
  status: EventStatus;
  category: EventCategory;
  actionTaken: string;
}

function ts(minsAgo: number): bigint {
  return BigInt(Date.now() - minsAgo * 60_000) * BigInt(1_000_000);
}

const FILE_PATHS = [
  "C:\\Users\\Administrator\\Documents\\Q4_Report.docx",
  "C:\\Users\\jsmith\\Desktop\\budget_2026.xlsx",
  "C:\\Users\\analyst\\Downloads\\threat_model.pdf",
  "C:\\ProgramData\\app\\config\\settings.encrypted",
  "C:\\Users\\Public\\Shared\\contracts_backup.docx",
  "C:\\Users\\Administrator\\Documents\\payroll_data.xlsx",
  "C:\\Windows\\Temp\\svchost_dump.bin",
  "C:\\Users\\jsmith\\Pictures\\family_photos.zip",
  "C:\\Program Files\\Enterprise\\logs\\access.log",
  "C:\\Users\\analyst\\Desktop\\research_notes.docx",
  "C:\\Users\\Administrator\\AppData\\Roaming\\vault.xlsx",
  "C:\\ProgramData\\Backup\\db_backup_2026.sql",
  "C:\\Users\\jsmith\\Documents\\client_list.csv",
  "C:\\Windows\\System32\\drivers\\netkvf.sys",
  "C:\\Users\\Public\\Music\\archive.tar.gz",
  "C:\\Users\\analyst\\Downloads\\invoice_batch.xlsx",
  "C:\\ProgramData\\Microsoft\\Windows\\report.docx",
  "C:\\Users\\Administrator\\Desktop\\credentials.kdbx",
  "C:\\Users\\jsmith\\Videos\\screen_rec_001.mp4",
  "C:\\Users\\analyst\\Documents\\HR_records.xlsx",
];

const API_NAMES = [
  "CryptEncrypt",
  "VirtualAllocEx",
  "WriteProcessMemory",
  "CreateRemoteThread",
  "NtQuerySystemInformation",
  "OpenProcess",
  "SetWindowsHookEx",
  "RegSetValueEx",
  "DeleteVolumeMountPoint",
  "FindFirstFileExW",
  "MoveFileWithProgress",
  "WNetOpenEnum",
  "SHFileOperation",
  "InternetOpenUrl",
  "HttpSendRequest",
  "WSAConnect",
  "BCryptEncrypt",
  "RtlDecompressBuffer",
  "ZwCreateFile",
  "NtWriteFile",
];

const PROCESSES = [
  "svchost.exe",
  "explorer.exe",
  "powershell.exe",
  "cmd.exe",
  "wscript.exe",
  "mshta.exe",
  "regsvr32.exe",
  "rundll32.exe",
  "lsass.exe",
  "notepad.exe",
  "conhost.exe",
  "taskhost.exe",
];

const IPS = [
  "185.220.101.47",
  "194.165.16.99",
  "45.142.212.100",
  "91.240.118.172",
  "176.111.174.67",
  "10.0.0.45",
  "172.16.3.12",
  "192.168.1.254",
  "203.0.113.42",
  "198.51.100.77",
];

const PORTS = [443, 8080, 4444, 1337, 9001, 21, 22, 53, 80, 6667];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function generateEvents(): ExtendedTelemetryEvent[] {
  const events: ExtendedTelemetryEvent[] = [];
  let id = 1;

  // 30 file_activity events
  for (let i = 0; i < 30; i++) {
    const isEnc = i < 14;
    const severity: SeverityLevel = isEnc
      ? i < 5
        ? "critical"
        : "high"
      : i < 22
        ? "medium"
        : "low";
    const status: EventStatus = isEnc
      ? i < 5
        ? "malicious"
        : "suspicious"
      : "benign";
    events.push({
      id: `EVT-${String(id++).padStart(4, "0")}`,
      timestamp: ts(i * 2 + 1),
      eventType: isEnc ? "FILE_ENCRYPTED" : "FILE_MODIFIED",
      source: pick(PROCESSES, i),
      destination: pick(FILE_PATHS, i),
      processName: pick(PROCESSES, i),
      filePath: pick(FILE_PATHS, i),
      severity,
      details: isEnc
        ? `Ransomware-like encryption detected on ${pick(FILE_PATHS, i)}. Entropy delta: +${(2.1 + i * 0.15).toFixed(2)}. XGBoost confidence: ${(0.87 + i * 0.003).toFixed(3)}.`
        : `File modification event: ${pick(FILE_PATHS, i)}. Normal write operation by process ${pick(PROCESSES, i)}.`,
      status,
      category: "file_activity",
      actionTaken:
        status === "malicious"
          ? "Process suspended, file quarantined"
          : status === "suspicious"
            ? "Monitoring escalated, alert raised"
            : "Logged, no action required",
    });
  }

  // 35 api_call events
  for (let i = 0; i < 35; i++) {
    const isMal = i < 12;
    const isSusp = i >= 12 && i < 22;
    const severity: SeverityLevel = isMal
      ? i < 4
        ? "critical"
        : "high"
      : isSusp
        ? "medium"
        : "low";
    const status: EventStatus = isMal
      ? "malicious"
      : isSusp
        ? "suspicious"
        : "benign";
    const api = pick(API_NAMES, i + 5);
    events.push({
      id: `EVT-${String(id++).padStart(4, "0")}`,
      timestamp: ts(i * 1.5 + 0.5),
      eventType: "API_CALL",
      source: pick(PROCESSES, i + 3),
      destination: api,
      processName: pick(PROCESSES, i + 3),
      filePath: api,
      severity,
      details: isMal
        ? `High-risk API ${api} called by ${pick(PROCESSES, i + 3)}. ML classifier flagged as ransomware behavior. Random Forest score: ${(0.78 + i * 0.01).toFixed(3)}.`
        : isSusp
          ? `Unusual API sequence detected: ${api}. Behavior deviates from baseline. LSTM anomaly score: ${(0.52 + i * 0.02).toFixed(3)}.`
          : `Routine API call: ${api} by ${pick(PROCESSES, i + 3)}. No anomalous patterns detected.`,
      status,
      category: "api_call",
      actionTaken:
        status === "malicious"
          ? "API call blocked, process flagged"
          : status === "suspicious"
            ? "AI deception layer activated"
            : "Logged",
    });
  }

  // 35 network_event events
  for (let i = 0; i < 35; i++) {
    const isMal = i < 10;
    const isSusp = i >= 10 && i < 20;
    const severity: SeverityLevel = isMal
      ? i < 3
        ? "critical"
        : "high"
      : isSusp
        ? "medium"
        : i < 30
          ? "low"
          : "info";
    const status: EventStatus = isMal
      ? "malicious"
      : isSusp
        ? "suspicious"
        : "benign";
    const ip = pick(IPS, i + 2);
    const port = pick(PORTS, i + 1);
    const proto = port === 443 ? "HTTPS" : port === 53 ? "DNS" : "TCP";
    events.push({
      id: `EVT-${String(id++).padStart(4, "0")}`,
      timestamp: ts(i * 1.8 + 0.2),
      eventType: "NETWORK_CONNECT",
      source: pick(PROCESSES, i + 1),
      destination: `${ip}:${port}`,
      processName: pick(PROCESSES, i + 1),
      filePath: `${ip}:${port}/${proto}`,
      severity,
      details: isMal
        ? `C2 beacon detected: ${ip}:${port} via ${proto}. Known threat actor infrastructure. GeoIP: RU/UA. Bytes sent: ${(1024 + i * 512).toLocaleString()}.`
        : isSusp
          ? `Unusual outbound connection to ${ip}:${port}. Port ${port} not in approved list. Threat score: ${(0.6 + i * 0.03).toFixed(2)}.`
          : `Routine ${proto} connection to ${ip}:${port} by ${pick(PROCESSES, i + 1)}.`,
      status,
      category: "network_event",
      actionTaken:
        status === "malicious"
          ? "Network isolated, connection blocked"
          : status === "suspicious"
            ? "Connection throttled, under analysis"
            : "Logged",
    });
  }

  // Sort by timestamp descending (most recent first)
  return events.sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1));
}

const INITIAL_EVENTS = generateEvents();

// ─── Types ───────────────────────────────────────────────────────────────────

type FilterCategory = "ALL" | "FILE ACTIVITY" | "API CALLS" | "NETWORK EVENTS";
type SortColumn = "timestamp" | "eventType" | "entity" | "status" | "severity";
type SortDir = "asc" | "desc";

const CATEGORY_MAP: Record<FilterCategory, EventCategory | null> = {
  ALL: null,
  "FILE ACTIVITY": "file_activity",
  "API CALLS": "api_call",
  "NETWORK EVENTS": "network_event",
};

const SEVERITY_ORDER: Record<SeverityLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

const STATUS_COLORS: Record<EventStatus, string> = {
  malicious: "border-destructive/60 bg-destructive/15 text-destructive",
  suspicious: "border-amber-500/50 bg-amber-500/10 text-amber-400",
  blocked: "border-orange-500/50 bg-orange-500/10 text-orange-400",
  benign: "border-primary/30 bg-primary/10 text-primary",
};

const EVENT_TYPE_COLORS: Record<string, string> = {
  FILE_ENCRYPTED: "text-destructive",
  FILE_MODIFIED: "text-amber-400",
  API_CALL: "text-purple-400",
  NETWORK_CONNECT: "text-cyan-400",
};

function formatTs(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  return new Date(ms).toISOString().replace("T", " ").slice(0, 23);
}

function formatTsShort(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  return new Date(ms).toISOString().slice(11, 23);
}

// ─── Page ────────────────────────────────────────────────────────────────────

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export default function TelemetryPage() {
  const [events, setEvents] =
    useState<ExtendedTelemetryEvent[]>(INITIAL_EVENTS);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<FilterCategory>("ALL");
  const [sortCol, setSortCol] = useState<SortColumn>("timestamp");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { lastRefreshed, isRefreshing } = useAutoRefresh(
    useCallback(() => {
      // Simulate new event on refresh
      setEvents((prev) => {
        const randomCategories: EventCategory[] = [
          "file_activity",
          "api_call",
          "network_event",
        ];
        const cat =
          randomCategories[Math.floor(Math.random() * randomCategories.length)];
        const sev: SeverityLevel[] = [
          "critical",
          "high",
          "medium",
          "low",
          "info",
        ];
        const st: EventStatus[] = ["malicious", "suspicious", "benign"];
        const newEv: ExtendedTelemetryEvent = {
          id: `EVT-${String(prev.length + 1001).padStart(4, "0")}`,
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
          eventType:
            cat === "file_activity"
              ? "FILE_MODIFIED"
              : cat === "api_call"
                ? "API_CALL"
                : "NETWORK_CONNECT",
          source: pick(PROCESSES, prev.length),
          destination: pick(FILE_PATHS, prev.length),
          processName: pick(PROCESSES, prev.length),
          filePath:
            cat === "network_event"
              ? `${pick(IPS, prev.length)}:${pick(PORTS, prev.length)}`
              : pick(FILE_PATHS, prev.length),
          severity: sev[Math.floor(Math.random() * sev.length)],
          details: `Real-time event captured by detection engine. Process: ${pick(PROCESSES, prev.length)}.`,
          status: st[Math.floor(Math.random() * st.length)],
          category: cat,
          actionTaken: "Under analysis",
        };
        return [newEv, ...prev].slice(0, 500);
      });
    }, []),
    4000,
  );

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 300);
  };

  const handleCategoryChange = (cat: FilterCategory) => {
    setFilterCategory(cat);
    setPage(1);
  };

  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("desc");
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    const catFilter = CATEGORY_MAP[filterCategory];
    return events.filter((ev) => {
      if (catFilter && ev.category !== catFilter) return false;
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        if (
          !ev.processName.toLowerCase().includes(q) &&
          !ev.filePath.toLowerCase().includes(q) &&
          !ev.details.toLowerCase().includes(q) &&
          !ev.eventType.toLowerCase().includes(q) &&
          !ev.id.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [events, filterCategory, debouncedSearch]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortCol === "timestamp") {
        cmp =
          a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0;
      } else if (sortCol === "eventType") {
        cmp = a.eventType.localeCompare(b.eventType);
      } else if (sortCol === "entity") {
        cmp = a.filePath.localeCompare(b.filePath);
      } else if (sortCol === "status") {
        const sOrder = { malicious: 0, suspicious: 1, blocked: 2, benign: 3 };
        cmp = sOrder[a.status] - sOrder[b.status];
      } else if (sortCol === "severity") {
        cmp = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, sorted.length);
  const pageData = sorted.slice(startIdx, endIdx);

  const SortIcon = ({ col }: { col: SortColumn }) => {
    if (sortCol !== col)
      return <ChevronsUpDown size={10} className="ml-1 inline opacity-40" />;
    return sortDir === "asc" ? (
      <ChevronUp size={10} className="ml-1 inline text-primary" />
    ) : (
      <ChevronDown size={10} className="ml-1 inline text-primary" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-bold tracking-widest text-foreground uppercase">
              Telemetry Logs
            </h1>
            <span
              className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary"
              data-ocid="total-events-badge"
            >
              {events.length.toLocaleString()} events
            </span>
            {isRefreshing && (
              <RefreshCw
                size={12}
                className="animate-spin text-primary"
                aria-label="Refreshing"
              />
            )}
          </div>
          <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
            Continuous file activity, API calls &amp; network behavior logging
          </p>
        </div>
        {lastRefreshed && (
          <div className="font-mono text-[10px] text-muted-foreground self-end">
            Last refresh:{" "}
            <span className="text-primary">
              {lastRefreshed.toISOString().replace("T", " ").slice(0, 23)}
            </span>
          </div>
        )}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2" data-ocid="filter-bar">
        {/* Category toggle buttons */}
        <div className="flex rounded border border-border overflow-hidden">
          {(
            [
              "ALL",
              "FILE ACTIVITY",
              "API CALLS",
              "NETWORK EVENTS",
            ] as FilterCategory[]
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={[
                "px-3 py-1.5 font-mono text-[10px] font-semibold tracking-widest uppercase transition-colors cursor-pointer",
                filterCategory === cat
                  ? "bg-primary text-background"
                  : "bg-card text-muted-foreground hover:text-foreground hover:bg-muted/40",
              ].join(" ")}
              data-ocid={`filter-cat-${cat.toLowerCase().replace(/ /g, "-")}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-1.5 rounded border border-border bg-card px-2.5 py-1.5 min-w-[260px]">
          <Search size={11} className="text-muted-foreground flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search entity, path, or details..."
            className="flex-1 bg-transparent font-mono text-xs text-foreground placeholder:text-muted-foreground/60 outline-none"
            data-ocid="search-input"
          />
          {search && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Clear search"
            >
              <X size={10} />
            </button>
          )}
        </div>

        {/* Export CSV (non-functional, UI only) */}
        <button
          type="button"
          className="ml-auto flex items-center gap-1.5 rounded border border-border bg-muted/30 px-3 py-1.5 font-mono text-[10px] text-muted-foreground uppercase tracking-wider hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
          data-ocid="export-csv-btn"
        >
          <Download size={11} />
          Export CSV
        </button>
      </div>

      {/* Events table */}
      <div
        className="rounded border border-border bg-card overflow-hidden"
        data-ocid="telemetry-table"
      >
        {/* Table header */}
        <div className="grid grid-cols-[160px_130px_160px_100px_90px_1fr] border-b border-border bg-muted/20 px-3">
          {(
            [
              { label: "Timestamp", col: "timestamp" as SortColumn },
              { label: "Event Type", col: "eventType" as SortColumn },
              { label: "Entity Name", col: "entity" as SortColumn },
              { label: "Status", col: "status" as SortColumn },
              { label: "Severity", col: "severity" as SortColumn },
              { label: "Details", col: null },
            ] as { label: string; col: SortColumn | null }[]
          ).map(({ label, col }) =>
            col ? (
              <button
                key={label}
                type="button"
                className="py-2 px-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground select-none cursor-pointer hover:text-foreground transition-colors text-left"
                onClick={() => handleSort(col)}
                aria-label={`Sort by ${label}`}
              >
                {label}
                <SortIcon col={col} />
              </button>
            ) : (
              <div
                key={label}
                className="py-2 px-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground select-none"
              >
                {label}
              </div>
            ),
          )}
        </div>

        {/* Table rows */}
        <div className="divide-y divide-border/60" aria-busy={isRefreshing}>
          {pageData.length === 0 && (
            <div
              className="flex items-center justify-center py-16 text-muted-foreground"
              data-ocid="telemetry-empty"
            >
              <span className="font-mono text-xs">
                No events match current filters
              </span>
            </div>
          )}
          {pageData.map((ev, rowIdx) => {
            const isExpanded = expandedId === ev.id;
            const borderClass =
              ev.status === "malicious"
                ? "border-l-2 border-l-destructive"
                : ev.status === "suspicious"
                  ? "border-l-2 border-l-amber-500"
                  : "border-l-2 border-l-transparent";

            return (
              <div key={ev.id} data-ocid={`telemetry-row-${ev.id}`}>
                {/* Main row */}
                <button
                  type="button"
                  className={[
                    "grid w-full grid-cols-[160px_130px_160px_100px_90px_1fr] px-3 py-2 cursor-pointer transition-colors text-left",
                    borderClass,
                    rowIdx % 2 === 0 ? "bg-card" : "bg-muted/10",
                    isExpanded ? "bg-muted/30" : "hover:bg-muted/25",
                  ].join(" ")}
                  onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                  aria-expanded={isExpanded}
                  aria-label={`Event ${ev.id}, ${ev.eventType}`}
                >
                  {/* Timestamp */}
                  <div className="px-1 font-mono text-[10px] text-muted-foreground tabular-nums whitespace-nowrap flex items-center">
                    {formatTsShort(ev.timestamp)}
                  </div>

                  {/* Event Type */}
                  <div className="px-1 flex items-center">
                    <span
                      className={[
                        "font-mono text-[10px] font-semibold",
                        EVENT_TYPE_COLORS[ev.eventType] ?? "text-foreground",
                      ].join(" ")}
                    >
                      {ev.eventType}
                    </span>
                  </div>

                  {/* Entity Name */}
                  <div className="px-1 min-w-0 flex items-center">
                    <span
                      className="font-mono text-[10px] text-foreground truncate block max-w-[150px]"
                      title={ev.filePath}
                    >
                      {ev.filePath.split("\\").pop() ?? ev.filePath}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="px-1 flex items-center">
                    <span
                      className={[
                        "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider",
                        STATUS_COLORS[ev.status],
                      ].join(" ")}
                    >
                      {ev.status}
                    </span>
                  </div>

                  {/* Severity */}
                  <div className="px-1 flex items-center">
                    <SeverityBadge severity={ev.severity} />
                  </div>

                  {/* Details */}
                  <div className="px-1 min-w-0 flex items-center">
                    <span
                      className="font-mono text-[10px] text-muted-foreground truncate block"
                      title={ev.details}
                    >
                      {ev.details}
                    </span>
                  </div>
                </button>

                {/* Expanded detail panel */}
                {isExpanded && (
                  <div
                    className="border-t border-border bg-muted/20 px-4 py-4 relative"
                    data-ocid={`telemetry-detail-${ev.id}`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(null)}
                      className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      aria-label="Close detail panel"
                    >
                      <X size={14} />
                    </button>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 pr-8 lg:grid-cols-3">
                      <DetailRow label="Event ID" value={ev.id} mono />
                      <DetailRow
                        label="Full Timestamp"
                        value={formatTs(ev.timestamp)}
                        mono
                      />
                      <DetailRow label="Event Type" value={ev.eventType} mono />
                      <DetailRow
                        label="Entity Name (Full Path)"
                        value={ev.filePath}
                        mono
                        full
                      />
                      <DetailRow
                        label="Status"
                        value={ev.status.toUpperCase()}
                        mono
                        colorClass={STATUS_COLORS[ev.status]}
                      />
                      <DetailRow
                        label="Severity"
                        value={ev.severity.toUpperCase()}
                        mono
                      />
                      <DetailRow
                        label="Source Process"
                        value={ev.processName}
                        mono
                      />
                      <DetailRow
                        label="Action Taken"
                        value={ev.actionTaken}
                        colorClass="text-primary"
                      />
                    </div>
                    <div className="mt-3 rounded border border-border/50 bg-card px-3 py-2">
                      <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                        Details
                      </span>
                      <p className="mt-1 font-mono text-[11px] text-foreground leading-relaxed">
                        {ev.details}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination */}
      <div
        className="flex flex-wrap items-center justify-between gap-3"
        data-ocid="pagination-bar"
      >
        <div className="font-mono text-[11px] text-muted-foreground">
          Page <span className="text-foreground font-semibold">{safePage}</span>{" "}
          of <span className="text-foreground font-semibold">{totalPages}</span>
          <span className="mx-2 text-border">|</span>
          Showing{" "}
          <span className="text-foreground font-semibold">
            {sorted.length === 0 ? 0 : startIdx + 1}
          </span>
          –<span className="text-foreground font-semibold">{endIdx}</span> of{" "}
          <span className="text-primary font-semibold">
            {sorted.length.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Per-page selector */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px] text-muted-foreground">
              Per page:
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded border border-border bg-card px-2 py-1 font-mono text-[11px] text-foreground outline-none cursor-pointer"
              data-ocid="page-size-select"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Prev / Next */}
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded border border-border bg-card px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-muted/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            data-ocid="pagination-prev"
          >
            ← Prev
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded border border-border bg-card px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-muted/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            data-ocid="pagination-next"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Helper component ────────────────────────────────────────────────────────

function DetailRow({
  label,
  value,
  mono = false,
  full = false,
  colorClass,
}: {
  label: string;
  value: string;
  mono?: boolean;
  full?: boolean;
  colorClass?: string;
}) {
  return (
    <div className={full ? "col-span-full" : ""}>
      <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <p
        className={[
          "mt-0.5 text-[11px] break-all",
          mono ? "font-mono" : "",
          colorClass
            ? (colorClass.split(" ").find((c) => c.startsWith("text-")) ??
              "text-foreground")
            : "text-foreground",
        ].join(" ")}
      >
        {value}
      </p>
    </div>
  );
}

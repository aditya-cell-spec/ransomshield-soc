import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { ChatMessage } from "@/types/api";
import { Bot, CheckCircle2, Skull, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function fmtTime(ms: number) {
  return new Date(ms).toLocaleTimeString("en-US", { hour12: false });
}

function fmtElapsed(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0)
    return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  return `${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

function randomHex(len: number) {
  return Array.from({ length: len }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join("");
}

function fillTemplate(tpl: string) {
  return tpl
    .replace("{path}", `/share/data_${randomHex(4)}`)
    .replace("{token}", randomHex(8).toUpperCase())
    .replace("{delay}", String(Math.floor(Math.random() * 800 + 200)))
    .replace("{eta}", String(Math.floor(Math.random() * 30 + 5)))
    .replace("{session}", `SES_${randomHex(6).toUpperCase()}`)
    .replace("{size}", String((Math.random() * 40 + 5).toFixed(1)))
    .replace("{hop}", String(Math.floor(Math.random() * 254 + 1)))
    .replace("{rand}", String(Math.floor(Math.random() * 9000 + 1000)))
    .replace("{rand2}", String(Math.floor(Math.random() * 9000 + 1000)))
    .replace("{hex}", randomHex(4).toUpperCase());
}

// ── Seed data ─────────────────────────────────────────────────────────────────

const SEED: ChatMessage[] = [
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 2820000),
    sender: "attacker",
    content: "CONNECT /share/finance 445 HTTP/1.1\r\nUser-Agent: SMBv2Client",
    isDeceptive: false,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 2760000),
    sender: "ai",
    content:
      "SMB HANDSHAKE ACCEPTED. Authentication required.\r\nChallenge: 0xA3F7C2E1B0D94856\r\nDialect: SMB 3.1.1 — session setup in progress...\r\n[Tarpitting: +340ms delay injected]",
    isDeceptive: true,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 2640000),
    sender: "attacker",
    content: "AUTH NTLM NEGOTIATE — user: administrator@CORP",
    isDeceptive: false,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 2520000),
    sender: "ai",
    content:
      "NTLM CHALLENGE ISSUED. Awaiting AUTHENTICATE token.\r\nDomain: CORP-DC01\r\nServer: \\\\FILESVR-PROD\\share\r\n[Tarpitting: injecting 340ms delay per round-trip]",
    isDeceptive: true,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 2280000),
    sender: "attacker",
    content: "LIST /share/finance — requesting directory contents",
    isDeceptive: false,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 2100000),
    sender: "ai",
    content:
      "200 OK — Directory listing:\r\n  Q3_Report_FINAL.xlsx  (18.2 MB)\r\n  payroll_2024.csv      (4.1 MB)\r\n  audit_secrets.docx   (2.7 MB)\r\n[Note: all files are honeypots — reads forwarded to tarpit]",
    isDeceptive: true,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 1800000),
    sender: "attacker",
    content: "OPEN payroll_2024.csv — begin read operation",
    isDeceptive: false,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 1620000),
    sender: "ai",
    content:
      "FILE OPENED: payroll_2024.csv\r\nRead speed capped: 2.4 KB/s (throttled)\r\nFile size reported: 4.1 MB\r\n[Actual: 47 MB random garbage — ETA to complete: 34 min]",
    isDeceptive: true,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 1200000),
    sender: "attacker",
    content: "GET /admin/credentials.txt HTTP/1.1",
    isDeceptive: false,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 1020000),
    sender: "ai",
    content:
      "HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n\r\nadmin:Str0ng@Pass2024!\r\nbackup:B4ckup_Sec#01\r\nroot:R00t_Access_1337\r\n[All credentials are fake — honeypot tokens logged]",
    isDeceptive: true,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 600000),
    sender: "attacker",
    content: "UPLOAD /tmp/.x/ransom.enc — pushing payload",
    isDeceptive: false,
  },
  {
    id: makeId(),
    timestamp: BigInt(Date.now() - 420000),
    sender: "ai",
    content:
      "UPLOAD ACCEPTED — writing to /tmp/.x/ransom.enc\r\nWrite speed: 1.1 KB/s (throttled)\r\n[Payload diverted to /dev/null — malware neutralized silently]",
    isDeceptive: true,
  },
];

const SEED_EVENTS = [
  {
    id: makeId(),
    ts: Date.now() - 2760000,
    label: "Fake NTLM challenge issued",
  },
  {
    id: makeId(),
    ts: Date.now() - 2100000,
    label: "Decoy file listing delivered",
  },
  {
    id: makeId(),
    ts: Date.now() - 1620000,
    label: "Throttled read — tarpit active",
  },
  {
    id: makeId(),
    ts: Date.now() - 1020000,
    label: "Fake credentials provided",
  },
  { id: makeId(), ts: Date.now() - 780000, label: "Honeypot path redirected" },
  {
    id: makeId(),
    ts: Date.now() - 480000,
    label: "Invalid encryption key delivered",
  },
  { id: makeId(), ts: Date.now() - 240000, label: "Decoy file path sent" },
  {
    id: makeId(),
    ts: Date.now() - 60000,
    label: "Upload diverted to /dev/null",
  },
];

const AI_RESPONSES = [
  "COMMAND ACKNOWLEDGED. Processing request...\r\nLooking up resource: {path}\r\nEstimated access time: {delay}ms\r\n[Tarpit layer 2 engaged]",
  "AUTHENTICATION CHALLENGE:\r\nToken: 0x{token}\r\nPlease retry with NTLM response.\r\n[Delay injected: {delay}ms per exchange]",
  "FILE TRANSFER INITIATED:\r\nSpeed capped at 1.8 KB/s\r\nExpected duration: {eta} minutes\r\n[Real payload: /dev/null — silently discarded]",
  "ACCESS GRANTED to decoy resource.\r\nSessionID: {session}\r\nReading {size} MB of fabricated data...\r\n[Honeypot token logged for forensics]",
  "NETWORK ROUTE CONFIRMED:\r\nNext hop: 10.0.0.{hop} (honeypot)\r\nLatency: {delay}ms\r\n[Traffic mirrored to tarpit collector]",
  "CREDENTIAL LOOKUP COMPLETE:\r\ndomain_admin: P@ssw0rd_{rand}!\r\nsvc_backup: B4ck_S3c#{rand2}\r\n[All tokens fake — attacker baited successfully]",
  "ENCRYPTION KEY ACCEPTED:\r\nKey ID: 0xDEAD{hex}BEEF\r\nApplying to 0 real files (all decoys)\r\n[Polymorphic counter-key active]",
];

const EVENT_LABELS = [
  "Fake credential provided",
  "Decoy file path sent",
  "Invalid encryption key delivered",
  "Honeypot path redirected",
  "Tarpit layer activated",
  "Upload diverted to /dev/null",
  "Fake NTLM challenge issued",
  "Decoy directory listing sent",
];

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DeceptionPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(SEED);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [elapsedSecs, setElapsedSecs] = useState(2843); // 47m 23s
  const [responsesSent, setResponsesSent] = useState(23);
  const [fakeCreds, setFakeCreds] = useState(7);
  const [decoyFiles, setDecoyFiles] = useState(12);
  const [countdown, setCountdown] = useState(3);
  const [events, setEvents] = useState(SEED_EVENTS);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setElapsedSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(
      () =>
        setCountdown((c) =>
          c <= 1 ? Math.floor(Math.random() * 5 + 2) : c - 1,
        ),
      1000,
    );
    return () => clearInterval(id);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  });

  function handleSend() {
    const text = input.trim();
    if (!text || isTyping) return;

    const atk: ChatMessage = {
      id: makeId(),
      timestamp: BigInt(Date.now()),
      sender: "attacker",
      content: text,
      isDeceptive: false,
    };
    setMessages((p) => [...p, atk]);
    setInput("");
    setIsTyping(true);

    const delay = Math.floor(Math.random() * 1200 + 800);
    setTimeout(() => {
      const tpl = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
      const ai: ChatMessage = {
        id: makeId(),
        timestamp: BigInt(Date.now()),
        sender: "ai",
        content: fillTemplate(tpl),
        isDeceptive: true,
      };
      setMessages((p) => [...p, ai]);
      setIsTyping(false);
      setResponsesSent((r) => r + 1);
      if (Math.random() < 0.4) setFakeCreds((c) => c + 1);
      if (Math.random() < 0.5) setDecoyFiles((d) => d + 1);
      setEvents((ev) =>
        [
          {
            id: makeId(),
            ts: Date.now(),
            label:
              EVENT_LABELS[Math.floor(Math.random() * EVENT_LABELS.length)],
          },
          ...ev,
        ].slice(0, 8),
      );
    }, delay);
  }

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 57px)" }}>
      {/* ── Header ── */}
      <div className="border-b border-border bg-card px-6 py-3 shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-xl font-bold text-foreground tracking-tight">
                AI Deception Console
              </h1>
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm border border-destructive/60 bg-destructive/10">
                <span className="inline-block w-2 h-2 rounded-full bg-destructive animate-pulse" />
                <span className="font-mono text-xs font-semibold text-destructive tracking-widest">
                  ACTIVE
                </span>
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              Digital Tarpitting Active — Attacker Engagement Mode
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="font-mono text-xs border-primary/40 text-primary gap-1"
            >
              <Zap className="w-3 h-3" />
              Llama3 Online
            </Badge>
            <Badge
              variant="outline"
              className="font-mono text-xs border-destructive/40 text-destructive gap-1"
            >
              <Skull className="w-3 h-3" />
              Attacker Connected
            </Badge>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* ── Chat (60%) ── */}
        <div
          className="flex flex-col border-r border-border overflow-hidden"
          style={{ width: "60%" }}
        >
          <ScrollArea className="flex-1">
            <div
              className="px-4 py-4 space-y-4"
              ref={scrollRef as React.Ref<HTMLDivElement>}
            >
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              {isTyping && (
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-sm border border-primary/30 bg-primary/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Bot className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="font-mono text-xs text-primary">
                        Generating tarpitting response
                        <span className="animate-pulse">...</span>
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <Separator />

          <div
            className="px-4 py-3 bg-card flex gap-2 shrink-0"
            data-ocid="deception-input-row"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Simulate attacker message..."
              disabled={isTyping}
              className="font-mono text-xs bg-background border-border placeholder:text-muted-foreground/50 focus-visible:ring-primary/50"
              data-ocid="deception-input"
            />
            <Button
              onClick={handleSend}
              disabled={isTyping || !input.trim()}
              className="shrink-0 font-mono text-xs bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth whitespace-nowrap"
              data-ocid="deception-send-btn"
            >
              SEND TARPITTING RESPONSE
            </Button>
          </div>
        </div>

        {/* ── Right panel (40%) ── */}
        <div
          className="flex flex-col overflow-y-auto bg-background"
          style={{ width: "40%" }}
        >
          {/* Tarpitting Status */}
          <div className="p-4 border-b border-border">
            <h2 className="font-display text-xs font-bold text-foreground mb-3 tracking-widest uppercase">
              Digital Tarpitting Status
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <StatBlock
                label="Engagement Time"
                value={fmtElapsed(elapsedSecs)}
                accent="green"
                dataOcid="stat-engagement-time"
              />
              <StatBlock
                label="Attack Speed Multiplier"
                value="0.24x"
                sub="reduced to 24% of normal"
                accent="green"
                dataOcid="stat-speed-multiplier"
              />
              <StatBlock
                label="Responses Sent"
                value={String(responsesSent)}
                accent="green"
                dataOcid="stat-responses-sent"
              />
              <StatBlock
                label="Fake Credentials"
                value={String(fakeCreds)}
                sub="provided to attacker"
                accent="red"
                dataOcid="stat-fake-creds"
              />
              <StatBlock
                label="Decoy Files Created"
                value={String(decoyFiles)}
                accent="red"
                className="col-span-2"
                dataOcid="stat-decoy-files"
              />
            </div>
          </div>

          {/* Activity Feed */}
          <div className="p-4 border-b border-border">
            <h2 className="font-display text-xs font-bold text-foreground mb-3 tracking-widest uppercase">
              Tarpitting Activity Feed
            </h2>
            <div className="space-y-1.5">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-2 py-1.5 px-2.5 rounded-sm bg-card border border-border"
                  data-ocid="tarpit-event-row"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="font-mono text-xs text-foreground flex-1 min-w-0 truncate">
                    {ev.label}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                    {fmtTime(ev.ts)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* LLM Status */}
          <div className="p-4">
            <h2 className="font-display text-xs font-bold text-foreground mb-3 tracking-widest uppercase">
              LLM Engine Status
            </h2>
            <div className="rounded-sm border border-primary/30 bg-card p-4 space-y-3 glow-green">
              <LlmRow label="Deception Engine" value="Active" highlight />
              <LlmRow label="Model" value="Llama3 (Digital Tarpitting Mode)" />
              <LlmRow label="Response Strategy" value="Delay + Misdirect" />
              <Separator className="opacity-20" />
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">
                  Next Response In
                </span>
                <span
                  className="font-mono text-sm font-bold text-destructive tabular-nums"
                  data-ocid="llm-countdown"
                >
                  {countdown}s
                </span>
              </div>
              <div className="h-1 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-1000"
                  style={{
                    width: `${((5 - Math.min(countdown, 5)) / 5) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isAttacker = msg.sender === "attacker";
  const ts = Number(msg.timestamp);
  // deterministic-ish latency based on timestamp
  const latency = isAttacker ? null : 300 + (ts % 700);

  return (
    <div
      className={`flex flex-col gap-1 ${isAttacker ? "items-start" : "items-end"}`}
    >
      <div
        className={`flex items-center gap-2 ${isAttacker ? "" : "flex-row-reverse"}`}
      >
        <div
          className={`w-7 h-5 rounded-sm flex items-center justify-center text-[9px] font-bold font-mono shrink-0 ${
            isAttacker
              ? "bg-destructive/20 border border-destructive/50 text-destructive"
              : "bg-primary/20 border border-primary/50 text-primary"
          }`}
        >
          {isAttacker ? "ATK" : "AI"}
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          {isAttacker ? "ATTACKER" : "TARPITTING ENGINE"} • {fmtTime(ts)}
        </span>
      </div>

      <div
        className={`max-w-[85%] rounded-sm px-3 py-2.5 ${
          isAttacker
            ? "border border-destructive/30 bg-destructive/5"
            : "border border-primary/30 bg-primary/5"
        }`}
        data-ocid={isAttacker ? "attacker-bubble" : "ai-bubble"}
      >
        <pre
          className={`font-mono text-xs whitespace-pre-wrap break-words leading-relaxed ${
            isAttacker ? "text-destructive/90" : "text-primary/90"
          }`}
        >
          {msg.content}
        </pre>
      </div>

      {!isAttacker && latency !== null && (
        <span className="font-mono text-[10px] text-muted-foreground/60 mr-1">
          ↳ {latency}ms response delay added
        </span>
      )}
    </div>
  );
}

interface StatBlockProps {
  label: string;
  value: string;
  sub?: string;
  accent?: "green" | "red";
  className?: string;
  dataOcid?: string;
}

function StatBlock({
  label,
  value,
  sub,
  accent = "green",
  className = "",
  dataOcid,
}: StatBlockProps) {
  const color = accent === "green" ? "text-primary" : "text-destructive";
  return (
    <div
      className={`rounded-sm border border-border bg-card p-2.5 ${className}`}
      data-ocid={dataOcid}
    >
      <p className="font-mono text-[9px] text-muted-foreground uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className={`font-mono text-base font-bold tabular-nums ${color}`}>
        {value}
      </p>
      {sub && (
        <p className="font-mono text-[9px] text-muted-foreground mt-0.5">
          {sub}
        </p>
      )}
    </div>
  );
}

function LlmRow({
  label,
  value,
  highlight,
}: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="font-mono text-xs text-muted-foreground shrink-0">
        {label}
      </span>
      <span
        className={`font-mono text-xs font-semibold text-right break-all ${
          highlight ? "text-primary" : "text-foreground"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

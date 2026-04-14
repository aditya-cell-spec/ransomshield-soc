import { useQuery } from "@tanstack/react-query";
import type {
  AlertSummary,
  ApiCallClassification,
  AttackPhase,
  AttackProgressMetrics,
  ChatMessage,
  EntropyReading,
  EntropySpike,
  GoldenHourState,
  LSTMStatus,
  ResponseAction,
  SystemHealth,
  TelemetryEvent,
  ThreatCategory,
  ZeroDayStatus,
} from "../types/api";
import { useRefreshTick } from "./useAutoRefresh";

// ─── Simulated data helpers ───────────────────────────────────────────────────
// Backend bindings are not yet generated; we provide realistic mock data
// so pages render meaningfully. Replace with real actor calls once bindgen runs.

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function nowBigInt(): bigint {
  return BigInt(Date.now()) * BigInt(1_000_000);
}

function generateSystemHealth(): SystemHealth {
  return {
    cpuUsage: randomBetween(4, 9.5),
    memoryUsage: randomBetween(22, 45),
    diskActivity: randomBetween(1, 8),
    networkActivity: randomBetween(2, 12),
    detectionEngineStatus: "online",
    aiEngineStatus: "online",
    lstmEngineStatus: "online",
    activeThreats: Math.floor(randomBetween(0, 3)),
    monitoredProcesses: Math.floor(randomBetween(210, 250)),
    lastUpdated: nowBigInt(),
  };
}

function generateEntropyHistory(): EntropyReading[] {
  const readings: EntropyReading[] = [];
  for (let i = 0; i < 24; i++) {
    const ts = BigInt(Date.now() - i * 3_600_000) * BigInt(1_000_000);
    readings.push({
      timestamp: ts,
      filePath: `/data/files/sector_${String(i).padStart(3, "0")}.bin`,
      entropyValue: i === 6 ? 7.82 : randomBetween(3.1, 5.4),
      baseline: 3.8,
      isSuspicious: i === 6,
      pid: Math.floor(randomBetween(1000, 9999)),
    });
  }
  return readings;
}

function generateAlertSummary(): AlertSummary {
  return {
    totalAlerts: 47,
    criticalAlerts: 1,
    highAlerts: 4,
    mediumAlerts: 18,
    lowAlerts: 24,
    activeIncidents: 1,
    resolvedToday: 12,
  };
}

function generateChatMessages(): ChatMessage[] {
  return [
    {
      id: "1",
      timestamp: nowBigInt(),
      sender: "attacker",
      content: "DECRYPT_KEY_REQUEST::SESSION_7841",
      isDeceptive: false,
    },
    {
      id: "2",
      timestamp: nowBigInt(),
      sender: "ai",
      content: "Initiating key exchange protocol... please standby.",
      isDeceptive: true,
    },
    {
      id: "3",
      timestamp: nowBigInt(),
      sender: "attacker",
      content: "PAYMENT_CONFIRM? BTC:3FZbgi29cpjq...",
      isDeceptive: false,
    },
    {
      id: "4",
      timestamp: nowBigInt(),
      sender: "ai",
      content: "Transaction validation in progress. ETA: 4 minutes.",
      isDeceptive: true,
    },
    {
      id: "5",
      timestamp: nowBigInt(),
      sender: "admin",
      content: "AI deception active — stall time: +18 min",
      isDeceptive: false,
    },
  ];
}

function generateResponseActions(): ResponseAction[] {
  return [
    {
      id: "ra-1",
      timestamp: nowBigInt(),
      actionType: "process_suspend",
      target: "PID 4821 (ransomware.exe)",
      status: "executed",
      triggeredBy: "automatic",
      description: "Suspended malicious process detected by XGBoost classifier",
    },
    {
      id: "ra-2",
      timestamp: nowBigInt(),
      actionType: "ai_deception",
      target: "Attacker C2 Channel",
      status: "executed",
      triggeredBy: "automatic",
      description: "LLM deception response deployed to stall attacker",
    },
    {
      id: "ra-3",
      timestamp: nowBigInt(),
      actionType: "file_quarantine",
      target: "/tmp/payload_stage2.bin",
      status: "executed",
      triggeredBy: "automatic",
      description: "High-entropy file quarantined",
    },
    {
      id: "ra-4",
      timestamp: nowBigInt(),
      actionType: "network_isolate",
      target: "192.168.1.54",
      status: "pending",
      triggeredBy: "manual",
      description: "Awaiting admin confirmation for network isolation",
    },
    {
      id: "ra-5",
      timestamp: nowBigInt(),
      actionType: "admin_alert",
      target: "SOC Team",
      status: "executed",
      triggeredBy: "automatic",
      description: "Critical alert dispatched to on-call analyst",
    },
  ];
}

function generateTelemetryEvents(): TelemetryEvent[] {
  const types = [
    "FILE_MODIFIED",
    "PROCESS_CREATED",
    "NETWORK_CONNECT",
    "API_CALL",
    "FILE_ENCRYPTED",
  ];
  const severities = [
    "low",
    "low",
    "medium",
    "medium",
    "high",
    "critical",
  ] as const;
  const events: TelemetryEvent[] = [];
  for (let i = 0; i < 30; i++) {
    events.push({
      id: `te-${i}`,
      timestamp: BigInt(Date.now() - i * 15_000) * BigInt(1_000_000),
      eventType: types[i % types.length],
      source: `192.168.1.${50 + (i % 20)}`,
      destination: `10.0.0.${1 + (i % 10)}`,
      processName: [
        "svchost.exe",
        "explorer.exe",
        "powershell.exe",
        "cmd.exe",
        "csrss.exe",
      ][i % 5],
      filePath: `/windows/system32/drivers/${["etc", "spool", "config"][i % 3]}/file_${i}.dat`,
      severity: severities[i % severities.length],
      details: `Event detail for record ${i} — classified by ML pipeline`,
    });
  }
  return events;
}

function generateApiClassifications(): ApiCallClassification[] {
  return [
    {
      apiName: "CryptEncrypt",
      callCount: 1842,
      classifiedAs: "malicious",
      confidence: 0.97,
      lastSeen: nowBigInt(),
      sourceProcess: "ransomware.exe",
    },
    {
      apiName: "CreateFileW",
      callCount: 5621,
      classifiedAs: "suspicious",
      confidence: 0.72,
      lastSeen: nowBigInt(),
      sourceProcess: "svchost.exe",
    },
    {
      apiName: "VirtualAllocEx",
      callCount: 312,
      classifiedAs: "malicious",
      confidence: 0.91,
      lastSeen: nowBigInt(),
      sourceProcess: "injector.dll",
    },
    {
      apiName: "RegSetValueEx",
      callCount: 88,
      classifiedAs: "suspicious",
      confidence: 0.63,
      lastSeen: nowBigInt(),
      sourceProcess: "setup.exe",
    },
    {
      apiName: "WinHttpOpen",
      callCount: 47,
      classifiedAs: "benign",
      confidence: 0.88,
      lastSeen: nowBigInt(),
      sourceProcess: "updater.exe",
    },
    {
      apiName: "DeleteFileW",
      callCount: 2901,
      classifiedAs: "suspicious",
      confidence: 0.78,
      lastSeen: nowBigInt(),
      sourceProcess: "cleanup.exe",
    },
  ];
}

function generateThreatCategories(): ThreatCategory[] {
  return [
    {
      categoryName: "Ransomware Encryption",
      threatCount: 1,
      severity: "critical",
      description: "Active file encryption routine detected",
      indicators: [
        "CryptEncrypt API",
        "High entropy writes",
        "Shadow copy deletion",
      ],
      lastDetected: nowBigInt(),
    },
    {
      categoryName: "C2 Communication",
      threatCount: 3,
      severity: "high",
      description: "Command and control beaconing observed",
      indicators: [
        "Periodic DNS queries",
        "Encrypted HTTP POST",
        "Tor exit nodes",
      ],
      lastDetected: nowBigInt(),
    },
    {
      categoryName: "Lateral Movement",
      threatCount: 2,
      severity: "high",
      description: "Credential harvesting and lateral spread",
      indicators: ["LSASS access", "PsExec usage", "SMB enumeration"],
      lastDetected: nowBigInt(),
    },
    {
      categoryName: "Persistence Mechanism",
      threatCount: 5,
      severity: "medium",
      description: "Registry and startup modifications",
      indicators: [
        "Run key modification",
        "Scheduled task creation",
        "Service installation",
      ],
      lastDetected: nowBigInt(),
    },
    {
      categoryName: "Privilege Escalation",
      threatCount: 1,
      severity: "medium",
      description: "UAC bypass attempt detected",
      indicators: ["Token impersonation", "Named pipe abuse", "DLL hijacking"],
      lastDetected: nowBigInt(),
    },
  ];
}

function generateZeroDayStatus(): ZeroDayStatus {
  return {
    polymorphicDetected: true,
    unknownSignatureCount: 3,
    mlModelVersion: "XGB-2.4.1 / RF-1.9.0",
    xgboostScore: 0.97,
    randomForestScore: 0.94,
    combinedConfidence: 0.96,
    lastAnalyzed: nowBigInt(),
  };
}

function generateLSTMStatus(): LSTMStatus {
  return {
    modelVersion: "LSTM-v3.1",
    sequenceLength: 128,
    isAnalyzing: true,
    lowAndSlowDetected: true,
    anomalyScore: 0.83,
    sequencesAnalyzed: 14820,
    alertThreshold: 0.75,
    lastSequenceTime: nowBigInt(),
  };
}

function generateEntropySpikes(): EntropySpike[] {
  return [
    {
      id: "es-1",
      timestamp: nowBigInt(),
      filePath: "/documents/contracts/q4_report.docx",
      entropyBefore: 3.2,
      entropyAfter: 7.9,
      delta: 4.7,
      pid: 4821,
      processName: "ransomware.exe",
      isFlaggedEncryption: true,
    },
    {
      id: "es-2",
      timestamp: nowBigInt(),
      filePath: "/photos/backup_2024.zip",
      entropyBefore: 4.1,
      entropyAfter: 7.8,
      delta: 3.7,
      pid: 4821,
      processName: "ransomware.exe",
      isFlaggedEncryption: true,
    },
    {
      id: "es-3",
      timestamp: nowBigInt(),
      filePath: "/data/customers.db",
      entropyBefore: 2.9,
      entropyAfter: 7.7,
      delta: 4.8,
      pid: 4821,
      processName: "ransomware.exe",
      isFlaggedEncryption: true,
    },
    {
      id: "es-4",
      timestamp: nowBigInt(),
      filePath: "/temp/cache_dump.bin",
      entropyBefore: 5.8,
      entropyAfter: 7.1,
      delta: 1.3,
      pid: 2112,
      processName: "compressor.exe",
      isFlaggedEncryption: false,
    },
  ];
}

function generateAttackPhases(): AttackPhase[] {
  return [
    {
      phase: 1,
      name: "Initial Access",
      startTime: BigInt(Date.now() - 3600000) * BigInt(1_000_000),
      endTime: BigInt(Date.now() - 3000000) * BigInt(1_000_000),
      status: "completed",
      description: "Phishing payload executed via malicious macro",
      aiResponse: "Process tree flagged by XGBoost (confidence: 94%)",
    },
    {
      phase: 2,
      name: "Reconnaissance",
      startTime: BigInt(Date.now() - 3000000) * BigInt(1_000_000),
      endTime: BigInt(Date.now() - 2400000) * BigInt(1_000_000),
      status: "completed",
      description: "Network enumeration and file system scan",
      aiResponse: "LSTM detected sequential scan pattern — alert raised",
    },
    {
      phase: 3,
      name: "Privilege Escalation",
      startTime: BigInt(Date.now() - 2400000) * BigInt(1_000_000),
      endTime: BigInt(Date.now() - 1800000) * BigInt(1_000_000),
      status: "completed",
      description: "UAC bypass via DLL hijacking",
      aiResponse: "Token impersonation API calls blocked",
    },
    {
      phase: 4,
      name: "Encryption Routine",
      startTime: BigInt(Date.now() - 1800000) * BigInt(1_000_000),
      endTime: null,
      status: "active",
      description: "Active file encryption — stalled by AI deception",
      aiResponse: "LLM tarpitting active — delay: +18 minutes gained",
    },
    {
      phase: 5,
      name: "Exfiltration",
      startTime: BigInt(0),
      endTime: null,
      status: "pending",
      description: "Data exfiltration to C2 (stalled)",
      aiResponse: "Network isolation ready to trigger",
    },
  ];
}

function generateAttackProgressMetrics(): AttackProgressMetrics {
  return {
    filesEncrypted: 247,
    filesProtected: 15420,
    filesTotal: 15667,
    percentageEncrypted: 1.58,
    attackVelocity: 12.4,
    projectedCompletionSeconds: 4800,
    timeStalled: 1080,
  };
}

function generateGoldenHourState(): GoldenHourState {
  return {
    attackDetected: true,
    attackStartTime: BigInt(Date.now() - 3600000) * BigInt(1_000_000),
    timeElapsedSeconds: 3600,
    timeGainedSeconds: 1080,
    stageDescription:
      "AI deception active — attacker stalled in ransom negotiation loop",
    percentageStalled: 30,
  };
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useSystemHealth() {
  const tick = useRefreshTick(4000);
  return useQuery<SystemHealth>({
    queryKey: ["systemHealth", tick],
    queryFn: generateSystemHealth,
    staleTime: 0,
  });
}

export function useEntropyHistory() {
  const tick = useRefreshTick(4000);
  return useQuery<EntropyReading[]>({
    queryKey: ["entropyHistory", tick],
    queryFn: generateEntropyHistory,
    staleTime: 0,
  });
}

export function useAlertSummary() {
  const tick = useRefreshTick(4000);
  return useQuery<AlertSummary>({
    queryKey: ["alertSummary", tick],
    queryFn: generateAlertSummary,
    staleTime: 0,
  });
}

export function useChatMessages() {
  const tick = useRefreshTick(4000);
  return useQuery<ChatMessage[]>({
    queryKey: ["chatMessages", tick],
    queryFn: generateChatMessages,
    staleTime: 0,
  });
}

export function useResponseActions() {
  const tick = useRefreshTick(4000);
  return useQuery<ResponseAction[]>({
    queryKey: ["responseActions", tick],
    queryFn: generateResponseActions,
    staleTime: 0,
  });
}

export function useTelemetryEvents() {
  const tick = useRefreshTick(4000);
  return useQuery<TelemetryEvent[]>({
    queryKey: ["telemetryEvents", tick],
    queryFn: generateTelemetryEvents,
    staleTime: 0,
  });
}

export function useApiClassifications() {
  const tick = useRefreshTick(4000);
  return useQuery<ApiCallClassification[]>({
    queryKey: ["apiClassifications", tick],
    queryFn: generateApiClassifications,
    staleTime: 0,
  });
}

export function useThreatCategories() {
  const tick = useRefreshTick(4000);
  return useQuery<ThreatCategory[]>({
    queryKey: ["threatCategories", tick],
    queryFn: generateThreatCategories,
    staleTime: 0,
  });
}

export function useZeroDayStatus() {
  const tick = useRefreshTick(4000);
  return useQuery<ZeroDayStatus>({
    queryKey: ["zeroDayStatus", tick],
    queryFn: generateZeroDayStatus,
    staleTime: 0,
  });
}

export function useLSTMStatus() {
  const tick = useRefreshTick(4000);
  return useQuery<LSTMStatus>({
    queryKey: ["lstmStatus", tick],
    queryFn: generateLSTMStatus,
    staleTime: 0,
  });
}

export function useEntropySpikes() {
  const tick = useRefreshTick(4000);
  return useQuery<EntropySpike[]>({
    queryKey: ["entropySpikes", tick],
    queryFn: generateEntropySpikes,
    staleTime: 0,
  });
}

export function useAttackPhases() {
  const tick = useRefreshTick(4000);
  return useQuery<AttackPhase[]>({
    queryKey: ["attackPhases", tick],
    queryFn: generateAttackPhases,
    staleTime: 0,
  });
}

export function useAttackProgressMetrics() {
  const tick = useRefreshTick(4000);
  return useQuery<AttackProgressMetrics>({
    queryKey: ["attackProgress", tick],
    queryFn: generateAttackProgressMetrics,
    staleTime: 0,
  });
}

export function useGoldenHourState() {
  const tick = useRefreshTick(4000);
  return useQuery<GoldenHourState>({
    queryKey: ["goldenHour", tick],
    queryFn: generateGoldenHourState,
    staleTime: 0,
  });
}

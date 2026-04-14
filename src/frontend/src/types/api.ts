export type SeverityLevel = "critical" | "high" | "medium" | "low" | "info";

export interface TelemetryEvent {
  id: string;
  timestamp: bigint;
  eventType: string;
  source: string;
  destination: string;
  processName: string;
  filePath: string;
  severity: SeverityLevel;
  details: string;
}

export interface ChatMessage {
  id: string;
  timestamp: bigint;
  sender: "attacker" | "ai" | "admin";
  content: string;
  isDeceptive: boolean;
}

export interface SystemHealth {
  cpuUsage: number;
  memoryUsage: number;
  diskActivity: number;
  networkActivity: number;
  detectionEngineStatus: "online" | "offline" | "degraded";
  aiEngineStatus: "online" | "offline" | "degraded";
  lstmEngineStatus: "online" | "offline" | "degraded";
  activeThreats: number;
  monitoredProcesses: number;
  lastUpdated: bigint;
}

export interface EntropyReading {
  timestamp: bigint;
  filePath: string;
  entropyValue: number;
  baseline: number;
  isSuspicious: boolean;
  pid: number;
}

export interface AlertSummary {
  totalAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
  mediumAlerts: number;
  lowAlerts: number;
  activeIncidents: number;
  resolvedToday: number;
}

export interface ResponseAction {
  id: string;
  timestamp: bigint;
  actionType:
    | "process_suspend"
    | "network_isolate"
    | "file_quarantine"
    | "ai_deception"
    | "admin_alert";
  target: string;
  status: "pending" | "executed" | "failed" | "reverted";
  triggeredBy: "automatic" | "manual";
  description: string;
}

export interface GoldenHourState {
  attackDetected: boolean;
  attackStartTime: bigint | null;
  timeElapsedSeconds: number;
  timeGainedSeconds: number;
  stageDescription: string;
  percentageStalled: number;
}

export interface ApiCallClassification {
  apiName: string;
  callCount: number;
  classifiedAs: "benign" | "suspicious" | "malicious";
  confidence: number;
  lastSeen: bigint;
  sourceProcess: string;
}

export interface ThreatCategory {
  categoryName: string;
  threatCount: number;
  severity: SeverityLevel;
  description: string;
  indicators: string[];
  lastDetected: bigint;
}

export interface ZeroDayStatus {
  polymorphicDetected: boolean;
  unknownSignatureCount: number;
  mlModelVersion: string;
  xgboostScore: number;
  randomForestScore: number;
  combinedConfidence: number;
  lastAnalyzed: bigint;
}

export interface LSTMStatus {
  modelVersion: string;
  sequenceLength: number;
  isAnalyzing: boolean;
  lowAndSlowDetected: boolean;
  anomalyScore: number;
  sequencesAnalyzed: number;
  alertThreshold: number;
  lastSequenceTime: bigint;
}

export interface EntropySpike {
  id: string;
  timestamp: bigint;
  filePath: string;
  entropyBefore: number;
  entropyAfter: number;
  delta: number;
  pid: number;
  processName: string;
  isFlaggedEncryption: boolean;
}

export interface AttackPhase {
  phase: number;
  name: string;
  startTime: bigint;
  endTime: bigint | null;
  status: "completed" | "active" | "pending";
  description: string;
  aiResponse: string;
}

export interface AttackProgressMetrics {
  filesEncrypted: number;
  filesProtected: number;
  filesTotal: number;
  percentageEncrypted: number;
  attackVelocity: number;
  projectedCompletionSeconds: number;
  timeStalled: number;
}

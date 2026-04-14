import type { backendInterface, EntropyReading } from "../backend";

const now = BigInt(Date.now()) * BigInt(1_000_000);
const hour = BigInt(3_600_000_000_000);

export const mockBackend: backendInterface = {
  addChatMessage: async (_sender, _content, _latency_ms) => BigInt(3),

  getAlertSummary: async () => ({
    low: BigInt(5),
    medium: BigInt(8),
    high: BigInt(4),
    critical: BigInt(2),
  }),

  getApiCallClassifications: async () => [
    { api_name: "CryptEncrypt", call_count: BigInt(142), classification: "malicious" },
    { api_name: "VirtualAlloc", call_count: BigInt(89), classification: "suspicious" },
    { api_name: "CreateFile", call_count: BigInt(67), classification: "benign" },
    { api_name: "WriteFile", call_count: BigInt(311), classification: "malicious" },
    { api_name: "NtSetValueKey", call_count: BigInt(23), classification: "suspicious" },
  ],

  getAttackPhases: async () => [
    { phase: "Reconnaissance", status: "completed", start_time: now - hour * BigInt(3), duration_seconds: BigInt(1200) },
    { phase: "Initial Access", status: "completed", start_time: now - hour * BigInt(2), duration_seconds: BigInt(600) },
    { phase: "Encryption Attempt", status: "stalled", start_time: now - hour, duration_seconds: BigInt(3600) },
    { phase: "Exfiltration", status: "blocked", start_time: now - BigInt(1_800_000_000_000), duration_seconds: BigInt(0) },
  ],

  getAttackProgressMetrics: async () => ({
    detection_latency_ms: BigInt(342),
    data_protected_percent: BigInt(98),
    stalling_duration_mins: BigInt(47),
  }),

  getBehavioralAnomalyScore: async () => BigInt(87),

  getChatMessages: async (_limit) => [
    { id: BigInt(1), sender: "attacker", content: "Your files are encrypted. Pay 5 BTC.", timestamp: now - BigInt(600_000_000_000), latency_ms: BigInt(0) },
    { id: BigInt(2), sender: "ai_defender", content: "We are reviewing your request. Our systems require verification.", timestamp: now - BigInt(540_000_000_000), latency_ms: BigInt(1240) },
    { id: BigInt(3), sender: "attacker", content: "You have 24 hours. Do not contact authorities.", timestamp: now - BigInt(480_000_000_000), latency_ms: BigInt(0) },
    { id: BigInt(4), sender: "ai_defender", content: "Our financial team has been notified. Please provide wallet address for verification.", timestamp: now - BigInt(420_000_000_000), latency_ms: BigInt(980) },
  ],

  getEntropyHistory: async (_limit) => {
    const readings: EntropyReading[] = [];
    for (let i = 20; i >= 0; i--) {
      const val = i < 5 ? 78 + Math.floor(Math.random() * 8) : 40 + Math.floor(Math.random() * 20);
      readings.push({ timestamp: now - BigInt(i) * BigInt(300_000_000_000), value: BigInt(val) });
    }
    return readings;
  },

  getEntropySpikes: async (_hours) => [
    { file_path: "/var/data/documents/Q4_report.xlsx", spike_value: BigInt(92), timestamp: now - BigInt(1_200_000_000_000) },
    { file_path: "/home/user/Desktop/backup.zip", spike_value: BigInt(89), timestamp: now - BigInt(900_000_000_000) },
    { file_path: "/srv/database/records.db", spike_value: BigInt(95), timestamp: now - BigInt(600_000_000_000) },
  ],

  getGoldenHourState: async () => ({
    attack_start_time: now - BigInt(7_200_000_000_000),
    stalling_start_time: now - BigInt(3_600_000_000_000),
    stalling_percentage: BigInt(300),
  }),

  getLSTMDetectionStatus: async () => ({
    stealth_detected: true,
    confidence: BigInt(91),
    sequence_length: BigInt(128),
  }),

  getNetworkIsolationStatus: async () => false,

  getResponseActions: async (_limit) => [
    { id: BigInt(1), action_type: "process_suspend", target: "ransomware.exe (PID 4821)", status: "completed", timestamp: now - BigInt(1_800_000_000_000) },
    { id: BigInt(2), action_type: "ai_deception", target: "attacker_c2_channel", status: "active", timestamp: now - BigInt(1_200_000_000_000) },
    { id: BigInt(3), action_type: "backup_trigger", target: "/var/critical/", status: "completed", timestamp: now - BigInt(900_000_000_000) },
    { id: BigInt(4), action_type: "network_isolation", target: "192.168.1.105", status: "pending", timestamp: now - BigInt(300_000_000_000) },
  ],

  getSystemHealth: async () => ({
    status: "alert",
    cpu_percent: BigInt(45),
    memory_percent: BigInt(62),
    disk_percent: BigInt(58),
    entropy_current: BigInt(82),
    ml_score: BigInt(87),
    alert_count: BigInt(12),
    threat_count: BigInt(7),
  }),

  getTelemetryCount: async (_filter_type) => BigInt(1247),

  getTelemetryEvents: async (_limit, _offset, _filter_type) => [
    { id: BigInt(1), event_type: "file_access", entity_name: "/var/data/Q4_report.xlsx", status: "suspicious", details: "High-frequency write operations detected", severity: "high", timestamp: now - BigInt(600_000_000_000) },
    { id: BigInt(2), event_type: "api_call", entity_name: "CryptEncrypt", status: "malicious", details: "Encryption API called 142 times in 30s", severity: "critical", timestamp: now - BigInt(540_000_000_000) },
    { id: BigInt(3), event_type: "network", entity_name: "192.168.1.105:4444", status: "blocked", details: "C2 beacon detected and blocked", severity: "critical", timestamp: now - BigInt(480_000_000_000) },
    { id: BigInt(4), event_type: "process", entity_name: "ransomware.exe", status: "suspended", details: "Malicious process suspended by automated response", severity: "high", timestamp: now - BigInt(420_000_000_000) },
    { id: BigInt(5), event_type: "file_access", entity_name: "/home/user/Desktop/backup.zip", status: "suspicious", details: "Entropy spike: 89.4%", severity: "medium", timestamp: now - BigInt(360_000_000_000) },
    { id: BigInt(6), event_type: "api_call", entity_name: "VirtualAlloc", status: "suspicious", details: "Memory allocation pattern matches known ransomware", severity: "medium", timestamp: now - BigInt(300_000_000_000) },
  ],

  getThreatCategories: async () => [
    { category: "Ransomware", count: BigInt(3) },
    { category: "C2 Beacon", count: BigInt(2) },
    { category: "Credential Theft", count: BigInt(1) },
    { category: "Lateral Movement", count: BigInt(1) },
  ],

  getZeroDayDetectionStatus: async () => ({
    detected: true,
    confidence: BigInt(84),
    pattern_type: "polymorphic_encryption",
  }),

  logTelemetryEvent: async (_event_type, _entity_name, _status, _details, _severity) => BigInt(100),

  recordResponseAction: async (_action_type, _target, _status) => BigInt(5),

  sendDeceptionResponse: async (_attacker_message) =>
    "Thank you for your message. Our security team is reviewing the situation. Please allow 2-4 hours for our compliance team to respond.",

  toggleNetworkIsolation: async () => true,

  updateSystemMetrics: async () => undefined,
};

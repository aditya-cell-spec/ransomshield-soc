import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ThreatCategory {
    count: bigint;
    category: string;
}
export type Timestamp = bigint;
export type EventId = bigint;
export interface AttackPhase {
    status: string;
    duration_seconds: bigint;
    start_time: Timestamp;
    phase: string;
}
export interface EntropyReading {
    value: bigint;
    timestamp: Timestamp;
}
export interface EntropySpike {
    spike_value: bigint;
    file_path: string;
    timestamp: Timestamp;
}
export interface LSTMDetectionStatus {
    sequence_length: bigint;
    stealth_detected: boolean;
    confidence: bigint;
}
export interface ApiCallClassification {
    call_count: bigint;
    api_name: string;
    classification: string;
}
export interface TelemetryEvent {
    id: EventId;
    status: string;
    timestamp: Timestamp;
    details: string;
    entity_name: string;
    severity: string;
    event_type: string;
}
export interface ZeroDayDetectionStatus {
    pattern_type: string;
    detected: boolean;
    confidence: bigint;
}
export interface ResponseAction {
    id: ActionId;
    status: string;
    action_type: string;
    target: string;
    timestamp: Timestamp;
}
export type MessageId = bigint;
export interface SystemHealth {
    status: string;
    entropy_current: bigint;
    cpu_percent: bigint;
    memory_percent: bigint;
    ml_score: bigint;
    alert_count: bigint;
    disk_percent: bigint;
    threat_count: bigint;
}
export interface GoldenHourState {
    stalling_percentage: bigint;
    stalling_start_time: Timestamp;
    attack_start_time: Timestamp;
}
export interface ChatMessage {
    id: MessageId;
    content: string;
    sender: string;
    timestamp: Timestamp;
    latency_ms: bigint;
}
export type ActionId = bigint;
export interface AlertSummary {
    low: bigint;
    high: bigint;
    critical: bigint;
    medium: bigint;
}
export interface AttackProgressMetrics {
    detection_latency_ms: bigint;
    data_protected_percent: bigint;
    stalling_duration_mins: bigint;
}
export interface backendInterface {
    addChatMessage(sender: string, content: string, latency_ms: bigint): Promise<bigint>;
    getAlertSummary(): Promise<AlertSummary>;
    getApiCallClassifications(): Promise<Array<ApiCallClassification>>;
    getAttackPhases(): Promise<Array<AttackPhase>>;
    getAttackProgressMetrics(): Promise<AttackProgressMetrics>;
    getBehavioralAnomalyScore(): Promise<bigint>;
    getChatMessages(limit: bigint): Promise<Array<ChatMessage>>;
    getEntropyHistory(limit: bigint): Promise<Array<EntropyReading>>;
    getEntropySpikes(hours: bigint): Promise<Array<EntropySpike>>;
    getGoldenHourState(): Promise<GoldenHourState>;
    getLSTMDetectionStatus(): Promise<LSTMDetectionStatus>;
    getNetworkIsolationStatus(): Promise<boolean>;
    getResponseActions(limit: bigint): Promise<Array<ResponseAction>>;
    getSystemHealth(): Promise<SystemHealth>;
    getTelemetryCount(filter_type: string | null): Promise<bigint>;
    getTelemetryEvents(limit: bigint, offset: bigint, filter_type: string | null): Promise<Array<TelemetryEvent>>;
    getThreatCategories(): Promise<Array<ThreatCategory>>;
    getZeroDayDetectionStatus(): Promise<ZeroDayDetectionStatus>;
    logTelemetryEvent(event_type: string, entity_name: string, status: string, details: string, severity: string): Promise<bigint>;
    recordResponseAction(action_type: string, target: string, status: string): Promise<bigint>;
    sendDeceptionResponse(attacker_message: string): Promise<string>;
    toggleNetworkIsolation(): Promise<boolean>;
    updateSystemMetrics(): Promise<void>;
}

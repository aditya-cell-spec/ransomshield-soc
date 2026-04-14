import List "mo:core/List";
import Time "mo:core/Time";
import TelemetryTypes "types/telemetry";
import DeceptionTypes "types/deception";
import HealthTypes "types/health";
import ResponseTypes "types/response";
import Common "types/common";
import TelemetryApi "mixins/telemetry-api";
import DeceptionApi "mixins/deception-api";
import HealthApi "mixins/health-api";
import ResponseApi "mixins/response-api";
import ThreatApi "mixins/threat-api";
import ForensicsApi "mixins/forensics-api";
import TelemetryLib "lib/telemetry";
import DeceptionLib "lib/deception";
import HealthLib "lib/health";
import ResponseLib "lib/response";

actor {
  // --- Telemetry state ---
  let telemetryEvents = List.empty<TelemetryTypes.TelemetryEvent>();
  let nextTelemetryId = { var value : Nat = 0 };

  // --- Deception chat state ---
  let chatMessages = List.empty<DeceptionTypes.ChatMessage>();
  let nextMessageId = { var value : Nat = 0 };

  // --- Health metrics state ---
  let cpuPercent = { var value : Nat = 45 };
  let memoryPercent = { var value : Nat = 62 };
  let diskPercent = { var value : Nat = 58 };
  let entropyHistory = List.empty<HealthTypes.EntropyReading>();
  let threatCount = { var value : Nat = 7 };
  let alertCount = { var value : Nat = 12 };
  let healthStatus = { var value : Text = "alert" };

  // --- Response action state ---
  let responseActions = List.empty<ResponseTypes.ResponseAction>();
  let nextActionId = { var value : Nat = 0 };
  let networkIsolated = { var value : Bool = false };
  let goldenHourState = {
    var value : ResponseTypes.GoldenHourState = {
      attack_start_time = Time.now();
      stalling_start_time = Time.now();
      stalling_percentage = 300;
    };
  };

  // --- Threat intelligence state ---
  let mlScore = { var value : Nat = 87 };
  let entropyValue = { var value : Nat = 82 };

  // --- Forensics state ---
  let attackStartTime = { var value : Common.Timestamp = Time.now() - 7_200_000_000_000 };

  // --- Seed data on init ---
  TelemetryLib.init(telemetryEvents, nextTelemetryId);
  DeceptionLib.init(chatMessages, nextMessageId);
  HealthLib.init(entropyHistory);
  ResponseLib.init(responseActions, nextActionId, goldenHourState);

  // --- Include all domain mixins ---
  include TelemetryApi(telemetryEvents, nextTelemetryId);
  include DeceptionApi(chatMessages, nextMessageId);
  include HealthApi(cpuPercent, memoryPercent, diskPercent, entropyHistory, threatCount, alertCount, healthStatus);
  include ResponseApi(responseActions, nextActionId, networkIsolated, goldenHourState);
  include ThreatApi(mlScore, threatCount, alertCount, entropyValue);
  include ForensicsApi(attackStartTime);
};

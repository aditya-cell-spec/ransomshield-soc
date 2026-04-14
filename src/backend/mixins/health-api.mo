import List "mo:core/List";
import HealthTypes "../types/health";
import HealthLib "../lib/health";

mixin (
  cpuPercent : { var value : Nat },
  memoryPercent : { var value : Nat },
  diskPercent : { var value : Nat },
  entropyHistory : List.List<HealthTypes.EntropyReading>,
  threatCount : { var value : Nat },
  alertCount : { var value : Nat },
  healthStatus : { var value : Text },
) {
  public query func getSystemHealth() : async HealthTypes.SystemHealth {
    HealthLib.getHealth(cpuPercent, memoryPercent, diskPercent, entropyHistory, threatCount, alertCount, healthStatus)
  };

  public func updateSystemMetrics() : async () {
    HealthLib.updateMetrics(cpuPercent, memoryPercent, diskPercent, entropyHistory, threatCount, alertCount, healthStatus)
  };

  public query func getEntropyHistory(limit : Nat) : async [HealthTypes.EntropyReading] {
    HealthLib.getEntropyHistory(entropyHistory, limit)
  };

  public query func getAlertSummary() : async HealthTypes.AlertSummary {
    HealthLib.getAlertSummary(alertCount.value, threatCount.value)
  };
};

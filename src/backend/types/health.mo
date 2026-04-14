import Common "common";

module {
  public type SystemHealth = {
    cpu_percent : Nat;
    memory_percent : Nat;
    disk_percent : Nat;
    entropy_current : Nat;
    ml_score : Nat;
    threat_count : Nat;
    alert_count : Nat;
    status : Text; // active | paused | alert
  };

  public type EntropyReading = {
    timestamp : Common.Timestamp;
    value : Nat;
  };

  public type AlertSummary = {
    critical : Nat;
    high : Nat;
    medium : Nat;
    low : Nat;
  };
};

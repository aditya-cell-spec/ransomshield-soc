import Common "common";

module {
  public type EntropySpike = {
    timestamp : Common.Timestamp;
    spike_value : Nat;
    file_path : Text;
  };

  public type AttackPhase = {
    phase : Text;
    start_time : Common.Timestamp;
    duration_seconds : Nat;
    status : Text;
  };

  public type AttackProgressMetrics = {
    detection_latency_ms : Nat;
    stalling_duration_mins : Nat;
    data_protected_percent : Nat;
  };
};

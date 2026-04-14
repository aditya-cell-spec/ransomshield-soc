import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/health";

module {
  // Seed 40 entropy history readings
  public func init(history : List.List<Types.EntropyReading>) {
    let baseTime = Time.now();
    let seedValues : [Nat] = [
      62, 65, 63, 68, 70, 67, 72, 75, 73, 78,
      82, 85, 87, 84, 88, 91, 89, 93, 90, 95,
      92, 88, 91, 94, 87, 90, 93, 96, 89, 92,
      95, 88, 91, 94, 97, 90, 93, 86, 89, 92,
    ];
    var i = 0;
    for (v in seedValues.vals()) {
      let reading : Types.EntropyReading = {
        timestamp = baseTime - (40 - i) * 90_000_000_000;
        value = v;
      };
      history.add(reading);
      i += 1;
    };
  };

  public func getHealth(
    cpu : { var value : Nat },
    memory : { var value : Nat },
    disk : { var value : Nat },
    entropyHistory : List.List<Types.EntropyReading>,
    threatCount : { var value : Nat },
    alertCount : { var value : Nat },
    status : { var value : Text },
  ) : Types.SystemHealth {
    let entropyVal = switch (entropyHistory.last()) {
      case (?r) r.value;
      case null 0;
    };
    {
      cpu_percent = cpu.value;
      memory_percent = memory.value;
      disk_percent = disk.value;
      entropy_current = entropyVal;
      ml_score = 85;
      threat_count = threatCount.value;
      alert_count = alertCount.value;
      status = status.value;
    }
  };

  public func updateMetrics(
    cpu : { var value : Nat },
    memory : { var value : Nat },
    disk : { var value : Nat },
    entropyHistory : List.List<Types.EntropyReading>,
    threatCount : { var value : Nat },
    alertCount : { var value : Nat },
    status : { var value : Text },
  ) {
    let t = Time.now();
    // Pseudo-random using time nanoseconds modulo
    let tAbs : Nat = if (t >= 0) t.toNat() else 0;
    let tMod = tAbs % 1000;
    cpu.value := 15 + (tMod % 51);
    memory.value := 30 + ((tMod * 7 + 13) % 51);
    disk.value := 40 + ((tMod * 3 + 7) % 36);

    let newEntropy : Nat = 60 + ((tMod * 11 + 17) % 36);
    let reading : Types.EntropyReading = {
      timestamp = t;
      value = newEntropy;
    };
    entropyHistory.add(reading);

    // Keep history capped at 100
    if (entropyHistory.size() > 100) {
      ignore entropyHistory.removeLast();
    };

    threatCount.value := 3 + ((tMod * 5 + 2) % 15);
    alertCount.value := 5 + ((tMod * 9 + 4) % 20);
    status.value := if (newEntropy > 88) "critical" else if (newEntropy > 78) "alert" else "active";
  };

  public func getEntropyHistory(
    history : List.List<Types.EntropyReading>,
    limit : Nat,
  ) : [Types.EntropyReading] {
    let total = history.size();
    if (total == 0) return [];
    let count = if (total < limit) total else limit;
    let start = if (total > count) total - count else 0;
    history.sliceToArray(start, total)
  };

  public func getAlertSummary(
    alertCount : Nat,
    threatCount : Nat,
  ) : Types.AlertSummary {
    let total = alertCount + threatCount;
    let critical = total / 4;
    let high = total / 3;
    let medium = total / 5;
    let low = if (total > critical + high + medium) total - critical - high - medium else 1;
    {
      critical;
      high;
      medium;
      low;
    }
  };
};

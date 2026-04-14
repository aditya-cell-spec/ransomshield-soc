import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/response";
import Common "../types/common";

module {
  public func init(
    actions : List.List<Types.ResponseAction>,
    nextId : { var value : Nat },
    goldenHour : { var value : Types.GoldenHourState },
  ) {
    let baseTime = Time.now();
    let seeds : [(Text, Text, Text)] = [
      ("suspend_process", "PID:4823 (explorer.exe)", "success"),
      ("isolate_network", "192.168.1.45", "success"),
      ("kill_process", "PID:7291 (ransomware.exe)", "success"),
      ("backup_data", "C:\\Users\\Admin\\Documents", "success"),
      ("notify_team", "SOC-ALERT: Critical ransomware detected", "success"),
      ("suspend_process", "PID:9134 (payload.exe)", "success"),
      ("isolate_network", "10.0.0.253", "success"),
      ("kill_process", "PID:2847 (cryptor.exe)", "success"),
      ("backup_data", "D:\\Shares\\Finance", "success"),
      ("suspend_process", "PID:6512 (svchost.exe injected)", "success"),
      ("kill_process", "PID:1203 (dropper.exe)", "success"),
      ("isolate_network", "172.16.0.55", "pending"),
      ("backup_data", "E:\\Backup\\archive", "success"),
      ("notify_team", "ESCALATION: Data exfiltration in progress", "success"),
      ("suspend_process", "PID:8834 (updater.exe)", "failed"),
      ("kill_process", "PID:3341 (wscript.exe)", "success"),
      ("isolate_network", "198.51.100.100", "pending"),
      ("backup_data", "C:\\Users\\Admin\\AppData", "failed"),
    ];

    var i = 0;
    for ((atype, target, status) in seeds.vals()) {
      let action : Types.ResponseAction = {
        id = nextId.value;
        timestamp = baseTime - (18 - i) * 120_000_000_000;
        action_type = atype;
        target;
        status;
      };
      actions.add(action);
      nextId.value += 1;
      i += 1;
    };

    // Set attack start time 2 hours ago for golden hour context
    goldenHour.value := {
      attack_start_time = baseTime - 7_200_000_000_000;
      stalling_start_time = baseTime - 6_900_000_000_000;
      stalling_percentage = 300;
    };
  };

  public func recordAction(
    actions : List.List<Types.ResponseAction>,
    nextId : { var value : Nat },
    action_type : Text,
    target : Text,
    status : Text,
  ) : Common.ActionId {
    let id = nextId.value;
    let action : Types.ResponseAction = {
      id;
      timestamp = Time.now();
      action_type;
      target;
      status;
    };
    actions.add(action);
    nextId.value += 1;
    id
  };

  public func getActions(
    actions : List.List<Types.ResponseAction>,
    limit : Nat,
  ) : [Types.ResponseAction] {
    let total = actions.size();
    if (total == 0) return [];
    let count = if (total < limit) total else limit;
    let start = if (total > count) total - count else 0;
    actions.sliceToArray(start, total)
  };

  public func getNetworkIsolation(isolated : { var value : Bool }) : Bool {
    isolated.value
  };

  public func toggleNetworkIsolation(isolated : { var value : Bool }) : Bool {
    isolated.value := not isolated.value;
    isolated.value
  };

  public func getGoldenHour(goldenHour : { var value : Types.GoldenHourState }) : Types.GoldenHourState {
    goldenHour.value
  };
};

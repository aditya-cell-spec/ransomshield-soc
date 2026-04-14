import Common "common";

module {
  public type ResponseAction = {
    id : Common.ActionId;
    timestamp : Common.Timestamp;
    action_type : Text; // suspend_process | isolate_network | kill_process | backup_data | notify_team
    target : Text;
    status : Text; // success | failed | pending
  };

  public type GoldenHourState = {
    attack_start_time : Common.Timestamp;
    stalling_start_time : Common.Timestamp;
    stalling_percentage : Nat;
  };
};

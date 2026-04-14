import Common "common";

module {
  public type ChatMessage = {
    id : Common.MessageId;
    timestamp : Common.Timestamp;
    sender : Text; // attacker | system
    content : Text;
    latency_ms : Nat;
  };
};

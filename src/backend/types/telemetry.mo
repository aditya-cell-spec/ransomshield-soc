import Common "common";

module {
  public type TelemetryEvent = {
    id : Common.EventId;
    timestamp : Common.Timestamp;
    event_type : Text; // file_activity | api_call | network_event
    entity_name : Text;
    status : Text; // normal | suspicious | malicious
    details : Text;
    severity : Text; // low | medium | high | critical
  };
};

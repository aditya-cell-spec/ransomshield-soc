import List "mo:core/List";
import TelemetryTypes "../types/telemetry";
import TelemetryLib "../lib/telemetry";

mixin (
  telemetryEvents : List.List<TelemetryTypes.TelemetryEvent>,
  nextTelemetryId : { var value : Nat },
) {
  public func logTelemetryEvent(
    event_type : Text,
    entity_name : Text,
    status : Text,
    details : Text,
    severity : Text,
  ) : async Nat {
    TelemetryLib.logEvent(telemetryEvents, nextTelemetryId, event_type, entity_name, status, details, severity)
  };

  public query func getTelemetryEvents(
    limit : Nat,
    offset : Nat,
    filter_type : ?Text,
  ) : async [TelemetryTypes.TelemetryEvent] {
    TelemetryLib.getEvents(telemetryEvents, limit, offset, filter_type)
  };

  public query func getTelemetryCount(filter_type : ?Text) : async Nat {
    TelemetryLib.getCount(telemetryEvents, filter_type)
  };
};

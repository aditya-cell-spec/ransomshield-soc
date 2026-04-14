import List "mo:core/List";
import ResponseTypes "../types/response";
import ResponseLib "../lib/response";

mixin (
  responseActions : List.List<ResponseTypes.ResponseAction>,
  nextActionId : { var value : Nat },
  networkIsolated : { var value : Bool },
  goldenHourState : { var value : ResponseTypes.GoldenHourState },
) {
  public func recordResponseAction(
    action_type : Text,
    target : Text,
    status : Text,
  ) : async Nat {
    ResponseLib.recordAction(responseActions, nextActionId, action_type, target, status)
  };

  public query func getResponseActions(limit : Nat) : async [ResponseTypes.ResponseAction] {
    ResponseLib.getActions(responseActions, limit)
  };

  public query func getNetworkIsolationStatus() : async Bool {
    ResponseLib.getNetworkIsolation(networkIsolated)
  };

  public func toggleNetworkIsolation() : async Bool {
    ResponseLib.toggleNetworkIsolation(networkIsolated)
  };

  public query func getGoldenHourState() : async ResponseTypes.GoldenHourState {
    ResponseLib.getGoldenHour(goldenHourState)
  };
};

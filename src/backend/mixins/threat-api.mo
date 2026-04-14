import ThreatTypes "../types/threat";
import ThreatLib "../lib/threat";

mixin (
  mlScore : { var value : Nat },
  threatCount : { var value : Nat },
  alertCount : { var value : Nat },
  entropyValue : { var value : Nat },
) {
  public query func getApiCallClassifications() : async [ThreatTypes.ApiCallClassification] {
    ThreatLib.getApiCallClassifications()
  };

  public query func getBehavioralAnomalyScore() : async Nat {
    ThreatLib.getBehavioralAnomalyScore(threatCount.value, entropyValue.value)
  };

  public query func getThreatCategories() : async [ThreatTypes.ThreatCategory] {
    ThreatLib.getThreatCategories(threatCount.value)
  };

  public query func getZeroDayDetectionStatus() : async ThreatTypes.ZeroDayDetectionStatus {
    ThreatLib.getZeroDayStatus(mlScore.value)
  };

  public query func getLSTMDetectionStatus() : async ThreatTypes.LSTMDetectionStatus {
    ThreatLib.getLSTMStatus(entropyValue.value)
  };
};

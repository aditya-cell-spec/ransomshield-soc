module {
  public type ApiCallClassification = {
    api_name : Text;
    call_count : Nat;
    classification : Text; // malicious | suspicious | safe
  };

  public type ThreatCategory = {
    category : Text;
    count : Nat;
  };

  public type ZeroDayDetectionStatus = {
    confidence : Nat;
    detected : Bool;
    pattern_type : Text;
  };

  public type LSTMDetectionStatus = {
    stealth_detected : Bool;
    sequence_length : Nat;
    confidence : Nat;
  };
};

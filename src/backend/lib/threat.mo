import Types "../types/threat";

module {
  public func getApiCallClassifications() : [Types.ApiCallClassification] {
    [
      { api_name = "CryptEncrypt"; call_count = 1847; classification = "malicious" },
      { api_name = "MapViewOfFile"; call_count = 423; classification = "malicious" },
      { api_name = "WriteProcessMemory"; call_count = 256; classification = "malicious" },
      { api_name = "CreateRemoteThread"; call_count = 89; classification = "malicious" },
      { api_name = "VirtualAllocEx"; call_count = 134; classification = "malicious" },
      { api_name = "CryptImportKey"; call_count = 12; classification = "malicious" },
      { api_name = "NtSetInformationProcess"; call_count = 67; classification = "suspicious" },
      { api_name = "OpenProcess"; call_count = 234; classification = "suspicious" },
      { api_name = "SetWindowsHookEx"; call_count = 45; classification = "suspicious" },
      { api_name = "RegSetValueEx"; call_count = 312; classification = "suspicious" },
      { api_name = "FindFirstFile"; call_count = 10423; classification = "suspicious" },
      { api_name = "InternetOpenUrl"; call_count = 78; classification = "suspicious" },
      { api_name = "ReadFile"; call_count = 24891; classification = "safe" },
      { api_name = "CreateFile"; call_count = 8712; classification = "safe" },
      { api_name = "CloseHandle"; call_count = 31204; classification = "safe" },
    ]
  };

  public func getBehavioralAnomalyScore(threatCount : Nat, entropyValue : Nat) : Nat {
    let score = threatCount * 8 + entropyValue / 2;
    if (score > 100) 100 else score
  };

  public func getThreatCategories(threatCount : Nat) : [Types.ThreatCategory] {
    let base = if (threatCount < 3) 3 else threatCount;
    [
      { category = "Ransomware"; count = base * 3 },
      { category = "Data Exfiltration"; count = base * 2 },
      { category = "Lateral Movement"; count = base + 4 },
      { category = "Credential Theft"; count = base + 2 },
      { category = "Persistence"; count = base + 1 },
    ]
  };

  public func getZeroDayStatus(mlScore : Nat) : Types.ZeroDayDetectionStatus {
    {
      confidence = mlScore;
      detected = mlScore > 70;
      pattern_type = if (mlScore > 90) "Polymorphic Ransomware"
                     else if (mlScore > 80) "Novel Encryption Routine"
                     else if (mlScore > 70) "Unknown API Call Sequence"
                     else "No Pattern Detected";
    }
  };

  public func getLSTMStatus(entropyValue : Nat) : Types.LSTMDetectionStatus {
    {
      stealth_detected = entropyValue > 75;
      sequence_length = if (entropyValue > 75) 47 else 12;
      confidence = if (entropyValue > 85) 94 else if (entropyValue > 75) 81 else 42;
    }
  };
};

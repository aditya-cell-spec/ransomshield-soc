import CoreArray "mo:core/Array";
import Time "mo:core/Time";
import Types "../types/forensics";
import Common "../types/common";

module {
  public func getEntropySpikes(hours : Nat) : [Types.EntropySpike] {
    let now = Time.now();
    let windowNs : Int = hours.toInt() * 3_600_000_000_000;

    let filePaths = [
      "C:\\Users\\Admin\\Documents\\contract.docx",
      "C:\\Users\\Admin\\Desktop\\report.xlsx",
      "D:\\Shares\\Finance\\Q4_budget.xlsx",
      "C:\\Users\\Admin\\Pictures\\company_logo.png",
      "D:\\Shares\\HR\\employee_records.csv",
      "C:\\Windows\\System32\\backup.dat",
      "E:\\Projects\\source_code.zip",
      "C:\\Users\\Admin\\Downloads\\invoice.pdf",
      "D:\\Shares\\Legal\\contracts_archive.zip",
      "C:\\ProgramData\\database.mdf",
      "D:\\Shares\\Finance\\payroll_2024.xlsx",
      "C:\\Users\\Admin\\Documents\\credentials.kdbx",
      "E:\\Backup\\system_backup.bak",
      "D:\\Shares\\IT\\network_diagram.vsd",
      "C:\\Users\\Admin\\Desktop\\presentation.pptx",
    ];

    let spikeCounts = if (hours < 1) 5 else if (hours < 6) 10 else 15;
    let steps = spikeCounts + 1;

    CoreArray.tabulate<Types.EntropySpike>(
      spikeCounts,
      func(i) {
        let ageNs : Int = (i + 1).toInt() * (windowNs / steps.toInt());
        let ts = now - ageNs;
        let pathIdx = i % filePaths.size();
        let spikeVal : Nat = 81 + (i * 7 % 19);
        {
          timestamp = ts;
          spike_value = spikeVal;
          file_path = filePaths[pathIdx];
        }
      },
    )
  };

  public func getAttackPhases(attackStart : Common.Timestamp) : [Types.AttackPhase] {
    [
      {
        phase = "Detection";
        start_time = attackStart;
        duration_seconds = 180;
        status = "completed";
      },
      {
        phase = "Escalation";
        start_time = attackStart + 180_000_000_000;
        duration_seconds = 420;
        status = "completed";
      },
      {
        phase = "Stalling";
        start_time = attackStart + 600_000_000_000;
        duration_seconds = 5400;
        status = "active";
      },
      {
        phase = "Isolation";
        start_time = attackStart + 6_000_000_000_000;
        duration_seconds = 0;
        status = "pending";
      },
    ]
  };

  public func getAttackProgressMetrics() : Types.AttackProgressMetrics {
    {
      detection_latency_ms = 312;
      stalling_duration_mins = 90;
      data_protected_percent = 87;
    }
  };
};

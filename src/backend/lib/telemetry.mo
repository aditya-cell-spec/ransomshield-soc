import List "mo:core/List";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Types "../types/telemetry";
import Common "../types/common";

module {
  // Seed 50+ realistic telemetry events
  public func init(events : List.List<Types.TelemetryEvent>, nextId : { var value : Nat }) {
    let seeds : [(Text, Text, Text, Text, Text)] = [
      ("file_activity", "C:\\Users\\Admin\\Documents\\report.docx", "suspicious", "File opened with unusual read pattern", "medium"),
      ("api_call", "CryptEncrypt", "malicious", "Encryption API called on 847 files in 3s", "critical"),
      ("network_event", "192.168.1.45:4444", "malicious", "Outbound connection to known C2 server", "critical"),
      ("file_activity", "C:\\Windows\\System32\\vssvc.exe", "suspicious", "Shadow copy deletion attempted", "high"),
      ("api_call", "MapViewOfFile", "malicious", "Memory-mapped file injection detected", "critical"),
      ("file_activity", "C:\\Users\\Admin\\Desktop\\invoice.pdf", "malicious", "File renamed to .enc extension", "critical"),
      ("api_call", "WriteProcessMemory", "malicious", "Cross-process memory write to explorer.exe", "critical"),
      ("network_event", "10.0.0.253:443", "suspicious", "Encrypted beacon traffic detected", "high"),
      ("file_activity", "C:\\ProgramData\\backup.dat", "suspicious", "Rapid sequential file access pattern", "medium"),
      ("api_call", "CreateRemoteThread", "malicious", "Remote thread injection into svchost.exe", "critical"),
      ("network_event", "8.8.4.4:53", "suspicious", "Anomalous DNS query volume: 2400 req/min", "high"),
      ("file_activity", "C:\\Users\\Admin\\AppData\\Local\\Temp\\payload.exe", "malicious", "Executable dropped in temp directory", "critical"),
      ("api_call", "VirtualAllocEx", "malicious", "Memory allocation in remote process", "critical"),
      ("file_activity", "D:\\Shares\\Finance\\Q4_report.xlsx", "malicious", "Network share file encrypted", "critical"),
      ("api_call", "NtSetInformationProcess", "suspicious", "Process privilege escalation attempt", "high"),
      ("network_event", "185.220.101.0:80", "malicious", "Connection to Tor exit node", "critical"),
      ("file_activity", "C:\\Users\\Admin\\Pictures\\family.jpg", "malicious", "Image file corrupted with ransomware header", "critical"),
      ("api_call", "RegSetValueEx", "suspicious", "Registry persistence key added", "high"),
      ("network_event", "10.0.0.101:445", "suspicious", "SMB lateral movement scan detected", "high"),
      ("file_activity", "C:\\Windows\\System32\\drivers\\etc\\hosts", "suspicious", "Hosts file modification attempt", "medium"),
      ("api_call", "CryptImportKey", "malicious", "RSA-2048 key imported for encryption", "critical"),
      ("file_activity", "C:\\Users\\Admin\\Documents\\contract.docx", "malicious", "File encrypted: contract.docx.enc", "critical"),
      ("api_call", "OpenProcess", "suspicious", "Process handle opened with PROCESS_ALL_ACCESS", "high"),
      ("network_event", "172.16.0.55:8080", "suspicious", "HTTP POST to suspicious external endpoint", "medium"),
      ("file_activity", "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\startup.bat", "malicious", "Startup entry added for persistence", "critical"),
      ("api_call", "SetWindowsHookEx", "suspicious", "Keyboard hook installed for credential capture", "high"),
      ("file_activity", "E:\\Backup\\archive.zip", "malicious", "Backup archive encrypted", "critical"),
      ("api_call", "WinCrypt32.dll!CryptEncrypt", "malicious", "Batch encryption: 1243 files encrypted", "critical"),
      ("network_event", "10.0.0.200:22", "suspicious", "SSH brute force from internal host", "high"),
      ("file_activity", "C:\\Users\\Admin\\Downloads\\update.exe", "malicious", "Dropper executed from downloads folder", "critical"),
      ("api_call", "AdjustTokenPrivileges", "suspicious", "SeDebugPrivilege enabled", "high"),
      ("network_event", "203.0.113.42:443", "malicious", "Data exfiltration: 2.4GB outbound transfer", "critical"),
      ("file_activity", "C:\\Windows\\Prefetch\\MALWARE.EXE-ABC12345.pf", "malicious", "Malware execution trace found in prefetch", "critical"),
      ("api_call", "NtQueryInformationProcess", "suspicious", "Anti-debug check detected", "medium"),
      ("network_event", "192.168.100.1:3389", "suspicious", "RDP connection attempt from external IP", "high"),
      ("file_activity", "C:\\Users\\Admin\\Documents\\password.txt", "suspicious", "Credential file accessed by unknown process", "high"),
      ("api_call", "InternetOpenUrl", "suspicious", "URL connection to pastebin.com for C2 config", "high"),
      ("file_activity", "C:\\Windows\\System32\\lsass.exe", "malicious", "LSASS memory dump attempted", "critical"),
      ("api_call", "MiniDumpWriteDump", "malicious", "Credential dumping via MiniDump", "critical"),
      ("network_event", "10.0.0.50:139", "suspicious", "NetBIOS enumeration detected", "medium"),
      ("file_activity", "C:\\Users\\Admin\\Desktop\\README_DECRYPT.txt", "malicious", "Ransomware note dropped on desktop", "critical"),
      ("api_call", "FindFirstFile", "suspicious", "Recursive file enumeration over 10000 files", "high"),
      ("network_event", "198.51.100.100:6667", "malicious", "IRC C2 channel communication detected", "critical"),
      ("file_activity", "C:\\Windows\\System32\\cmd.exe", "suspicious", "cmd.exe spawned by Office application", "high"),
      ("api_call", "LoadLibraryExW", "suspicious", "DLL side-loading detected", "high"),
      ("network_event", "192.168.1.200:5985", "suspicious", "WinRM lateral movement detected", "high"),
      ("file_activity", "D:\\Shares\\HR\\employee_data.xlsx", "malicious", "HR database file encrypted", "critical"),
      ("api_call", "CryptHashData", "malicious", "SHA256 hash computation on victim files", "medium"),
      ("network_event", "10.0.0.0:0", "normal", "Standard ARP broadcast", "low"),
      ("file_activity", "C:\\Windows\\System32\\notepad.exe", "normal", "Standard file access", "low"),
      ("api_call", "ReadFile", "normal", "Normal file read operation", "low"),
      ("network_event", "8.8.8.8:53", "normal", "Standard DNS resolution", "low"),
      ("file_activity", "C:\\Users\\Admin\\AppData\\Roaming\\Microsoft\\Windows\\Recent\\malware.lnk", "malicious", "LNK file created for persistence", "critical"),
    ];

    var i = 0;
    let baseTime = Time.now();
    for ((etype, entity, status, details, severity) in seeds.vals()) {
      let ev : Types.TelemetryEvent = {
        id = nextId.value;
        timestamp = baseTime - (53 - i) * 60_000_000_000; // spread 53 minutes back
        event_type = etype;
        entity_name = entity;
        status = status;
        details = details;
        severity = severity;
      };
      events.add(ev);
      nextId.value += 1;
      i += 1;
    };
  };

  public func logEvent(
    events : List.List<Types.TelemetryEvent>,
    nextId : { var value : Nat },
    event_type : Text,
    entity_name : Text,
    status : Text,
    details : Text,
    severity : Text,
  ) : Common.EventId {
    let id = nextId.value;
    let ev : Types.TelemetryEvent = {
      id;
      timestamp = Time.now();
      event_type;
      entity_name;
      status;
      details;
      severity;
    };
    events.add(ev);
    nextId.value += 1;
    id
  };

  public func getEvents(
    events : List.List<Types.TelemetryEvent>,
    limit : Nat,
    offset : Nat,
    filter_type : ?Text,
  ) : [Types.TelemetryEvent] {
    let filtered = switch (filter_type) {
      case null { events };
      case (?ft) { events.filter(func(e) { e.event_type == ft }) };
    };
    let total = filtered.size();
    if (offset >= total) return [];
    let available = total - offset;
    let count = if (available < limit) available else limit;
    filtered.sliceToArray(offset, offset + count)
  };

  public func getCount(
    events : List.List<Types.TelemetryEvent>,
    filter_type : ?Text,
  ) : Nat {
    switch (filter_type) {
      case null { events.size() };
      case (?ft) {
        events.foldLeft<Nat, Types.TelemetryEvent>(0, func(acc, e) {
          if (e.event_type == ft) acc + 1 else acc
        })
      };
    }
  };
};

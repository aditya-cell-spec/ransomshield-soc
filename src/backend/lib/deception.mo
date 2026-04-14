import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/deception";
import Common "../types/common";

module {
  public func init(messages : List.List<Types.ChatMessage>, nextId : { var value : Nat }) {
    let seeds : [(Text, Text, Nat)] = [
      ("attacker", "Hello? Is anyone there? I have encrypted your files.", 0),
      ("system", "This system is experiencing technical difficulties. Please wait while we restore services.", 2340),
      ("attacker", "Your files are encrypted with AES-256. Pay 5 BTC to recover them.", 0),
      ("system", "I understand you claim to have encrypted our files. However, our backup systems are currently restoring data. This may take some time.", 3120),
      ("attacker", "Don't bother with backups. I deleted shadow copies. Pay or lose everything.", 0),
      ("system", "Our security team has been notified. We are evaluating your demands. What proof do you have that decryption is possible?", 4780),
      ("attacker", "Here is a sample decryption: file.docx -> [base64 preview]. Send payment to bc1q...", 0),
      ("system", "We are in discussions with our board of directors about your payment demand. This requires approval from multiple stakeholders. Please allow 48-72 hours.", 5890),
      ("attacker", "You have 24 hours, not 72. The price doubles after that.", 0),
      ("system", "Understood. We are taking your timeline seriously. Our financial team requires specific payment instructions. Please provide detailed wallet information and a test decryption of a 50MB file.", 6230),
      ("attacker", "Fine. Here are the payment details. The wallet is bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", 0),
      ("system", "Thank you. We have forwarded this to our cryptocurrency compliance team. Due to banking regulations, we need to verify your identity before proceeding. Can you provide a proof of capability?", 7450),
      ("attacker", "I don't need to verify anything. Just pay!", 0),
      ("system", "We understand your frustration. Our IT team is still assessing the full scope of the impact. We estimate we can process payment within 18 hours pending board approval.", 4320),
      ("attacker", "Clock is ticking. 12 hours left at current price.", 0),
      ("system", "We are actively working on this. Our legal team has raised questions about jurisdiction. Can you tell us which country you are operating from? This affects payment processing.", 8910),
      ("attacker", "That's irrelevant. Just pay!", 0),
      ("system", "Our cryptocurrency exchange requires a 24-hour verification period for transactions of this size. We are proceeding as fast as compliance allows.", 3670),
      ("attacker", "Fine. I will wait but the price is now 7 BTC.", 0),
      ("system", "Noted. We are escalating this to emergency board authorization. Please stand by.", 5120),
    ];

    let baseTime = Time.now();
    var i = 0;
    for ((sender, content, latency) in seeds.vals()) {
      let msg : Types.ChatMessage = {
        id = nextId.value;
        timestamp = baseTime - (20 - i) * 180_000_000_000; // spread 60 minutes back
        sender;
        content;
        latency_ms = latency;
      };
      messages.add(msg);
      nextId.value += 1;
      i += 1;
    };
  };

  public func addMessage(
    messages : List.List<Types.ChatMessage>,
    nextId : { var value : Nat },
    sender : Text,
    content : Text,
    latency_ms : Nat,
  ) : Common.MessageId {
    let id = nextId.value;
    let msg : Types.ChatMessage = {
      id;
      timestamp = Time.now();
      sender;
      content;
      latency_ms;
    };
    messages.add(msg);
    nextId.value += 1;
    id
  };

  public func getMessages(
    messages : List.List<Types.ChatMessage>,
    limit : Nat,
  ) : [Types.ChatMessage] {
    let total = messages.size();
    if (total == 0) return [];
    let count = if (total < limit) total else limit;
    let start = if (total > count) total - count else 0;
    messages.sliceToArray(start, total)
  };
};

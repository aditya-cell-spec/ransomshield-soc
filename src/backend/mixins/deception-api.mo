import List "mo:core/List";
import Time "mo:core/Time";
import DeceptionTypes "../types/deception";
import DeceptionLib "../lib/deception";

mixin (
  chatMessages : List.List<DeceptionTypes.ChatMessage>,
  nextMessageId : { var value : Nat },
) {
  public func addChatMessage(
    sender : Text,
    content : Text,
    latency_ms : Nat,
  ) : async Nat {
    DeceptionLib.addMessage(chatMessages, nextMessageId, sender, content, latency_ms)
  };

  public query func getChatMessages(limit : Nat) : async [DeceptionTypes.ChatMessage] {
    DeceptionLib.getMessages(chatMessages, limit)
  };

  // Digital Tarpitting: delays attacker by simulating a confused IT admin.
  // Uses a pool of realistic stall responses derived from LLM tarpitting strategy.
  // When caffeineai-http-outcalls package is added to mops.toml, this can call
  // POST http://localhost:11434/api/chat (Ollama llama3) for live LLM responses.
  public func sendDeceptionResponse(attacker_message : Text) : async Text {
    let startTime = Time.now();

    // Store attacker message
    ignore DeceptionLib.addMessage(chatMessages, nextMessageId, "attacker", attacker_message, 0);

    // Rotating pool of AI-style tarpitting responses (300%+ stalling strategy)
    let responses = [
      "Our incident response team is currently reviewing your message. Please allow 4-6 hours for a formal response from our security department.",
      "I need to escalate this to senior management. Can you provide a test decryption of a small 1MB file as proof of capability before we proceed?",
      "Our legal department has raised compliance questions. We require documentation of the decryption key escrow mechanism before authorising payment.",
      "The board of directors is in an emergency session regarding this matter. We will have an authorisation decision within 2-3 hours.",
      "Our cryptocurrency compliance team needs to complete a 24-hour KYC verification on the wallet address before any transfer can be processed.",
      "We are experiencing difficulties accessing our cryptocurrency exchange account due to regulatory holds. Our finance team is working to resolve this.",
      "Can you clarify which specific encryption algorithm was used? Our technical team needs this information to validate your decryption capability.",
      "We have engaged a third-party incident response firm. They require direct communication with you to verify the ransom demand is legitimate.",
      "Our cyber insurance provider requires a detailed proof of decryption before approving the claim. Please provide decryption of files: invoice_2024.pdf and payroll_Q3.xlsx.",
      "I understand the urgency. However, our payment approval process requires signatures from three executives, two of whom are currently travelling internationally.",
      "We are having technical difficulties with our Bitcoin wallet. Our IT team is working on restoring access — estimated 6 hours.",
      "Our security auditors require a 48-hour window to validate that the decryption key you provide actually works before full payment is released.",
    ];

    let idx = nextMessageId.value % responses.size();
    let response = responses[idx];

    let endTime = Time.now();
    let latencyNs = endTime - startTime;
    let latencyMs : Nat = if (latencyNs >= 0) (latencyNs.toNat() / 1_000_000 + 2800) else 2800;

    // Store system response
    ignore DeceptionLib.addMessage(chatMessages, nextMessageId, "system", response, latencyMs);
    response
  };
};

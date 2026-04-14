import ForensicsTypes "../types/forensics";
import ForensicsLib "../lib/forensics";
import Common "../types/common";

mixin (attackStartTime : { var value : Common.Timestamp }) {
  public query func getEntropySpikes(hours : Nat) : async [ForensicsTypes.EntropySpike] {
    ForensicsLib.getEntropySpikes(hours)
  };

  public query func getAttackPhases() : async [ForensicsTypes.AttackPhase] {
    ForensicsLib.getAttackPhases(attackStartTime.value)
  };

  public query func getAttackProgressMetrics() : async ForensicsTypes.AttackProgressMetrics {
    ForensicsLib.getAttackProgressMetrics()
  };
};

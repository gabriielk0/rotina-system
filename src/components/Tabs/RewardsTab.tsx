import { useRoutineState } from '../../hooks/useRoutineState';

interface RewardsTabProps {
  routineState: ReturnType<typeof useRoutineState>;
  onOpenRewardModal: () => void;
}

export default function RewardsTab({ routineState, onOpenRewardModal }: RewardsTabProps) {
  const { state, claimReward } = routineState;

  return (
    <div className="sec on">
      {/* Header with XP available */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>XP disponível</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: 'var(--ac2)' }} id="xp-avail">
            {state.xp}
          </div>
        </div>
        <button className="btn" onClick={onOpenRewardModal}>
          <i className="ti ti-plus"></i> criar
        </button>
      </div>

      {/* Rewards Grid */}
      <div className="rgrid">
        {state.rewards.map((r) => {
          const canClaim = state.xp >= r.cost && !r.claimed;
          const statusClass = r.claimed ? 'claimed' : canClaim ? '' : 'locked';

          return (
            <div
              key={r.id}
              className={`rcard ${statusClass}`}
              onClick={() => canClaim && claimReward(r.id)}
            >
              <div className="ricon">{r.icon}</div>
              <div className="rname">{r.name}</div>
              <div className="rcost">
                {r.claimed ? '✓ Resgatada' : `🔮 ${r.cost} XP`}
              </div>
              {canClaim && (
                <div style={{ fontSize: '10px', color: 'var(--green)', marginTop: '4px' }}>
                  toque para resgatar
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

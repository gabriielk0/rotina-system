import { useRoutineState } from '../../hooks/useRoutineState';

interface HabitsTabProps {
  routineState: ReturnType<typeof useRoutineState>;
}

export default function HabitsTab({ routineState }: HabitsTabProps) {
  const { state, toggleHabit, updateWater } = routineState;

  const handleWaterClick = (idx: number) => {
    // If user clicks on glass, toggle value
    const newVal = state.water === idx + 1 ? idx : idx + 1;
    updateWater(newVal);
  };

  const handleAddWater = () => {
    updateWater(state.water + 1);
  };

  const handleRemoveWater = () => {
    updateWater(state.water - 1);
  };

  return (
    <div className="sec on">
      {/* Habits Grid */}
      <div className="lbl">Hábitos de hoje</div>
      <div className="hgrid">
        {state.habits.map((h) => (
          <div
            key={h.id}
            className={`hcard ${h.done ? 'on' : ''}`}
            onClick={() => toggleHabit(h.id)}
          >
            <i className={`ti ${h.icon}`}></i>
            <div className="hname">{h.name}</div>
            <div className="hsub">
              {h.done ? '✓ feito hoje' : `🔥 ${h.streak} dias`}
            </div>
          </div>
        ))}
      </div>

      {/* Water Tracker */}
      <div className="lbl" style={{ marginTop: '14px' }}>
        <i className="ti ti-droplet"></i>Água — meta diária
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
        <div className="wglass-row" style={{ flex: 1 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className={`wglass ${i < state.water ? 'on' : ''}`}
              onClick={() => handleWaterClick(i)}
            >
              💧
            </div>
          ))}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--muted)' }} id="water-lbl">
          {state.water}/8
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '8px' }}>
        <button className="btn" onClick={handleAddWater}>
          <i className="ti ti-plus"></i> copo
        </button>
        <button className="btn" onClick={handleRemoveWater}>
          <i className="ti ti-minus"></i>
        </button>
      </div>
    </div>
  );
}

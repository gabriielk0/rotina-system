import { useState, useEffect } from 'react';
import { useRoutineState, today, dateKey } from '../../hooks/useRoutineState';

interface FocusTabProps {
  routineState: ReturnType<typeof useRoutineState>;
}

export default function FocusTab({ routineState }: FocusTabProps) {
  const { state, toggleNotif, awardFocusXp } = routineState;

  const [tWork, setTWork] = useState(25);
  const [tBreak, setTBreak] = useState(5);
  const [tLeft, setTLeft] = useState(25 * 60);
  const [tRun, setTRun] = useState(false);
  const [tBreakOn, setTBreakOn] = useState(false);
  const [activeMode, setActiveMode] = useState<'pomo' | 'deep' | 'sprint'>('pomo');

  // Format MM:SS
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Timer Tick useEffect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (tRun) {
      interval = setInterval(() => {
        setTLeft((prev) => {
          if (prev <= 1) {
            // Timer complete!
            setTRun(false);
            const nextBreakOn = !tBreakOn;
            setTBreakOn(nextBreakOn);
            
            const nextDuration = nextBreakOn ? tBreak : tWork;
            
            if (!nextBreakOn) {
              // Work session complete -> reward XP!
              awardFocusXp();
            }
            
            return nextDuration * 60;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [tRun, tBreakOn, tWork, tBreak, awardFocusXp]);

  const toggleTimer = () => {
    setTRun(!tRun);
  };

  const resetTimer = () => {
    setTRun(false);
    setTBreakOn(false);
    setTLeft(tWork * 60);
  };

  const setMode = (work: number, breakM: number, modeName: 'pomo' | 'deep' | 'sprint') => {
    setTRun(false);
    setTBreakOn(false);
    setTWork(work);
    setTBreak(breakM);
    setTLeft(work * 60);
    setActiveMode(modeName);
  };

  // SVG circular arc progress calculation
  const totalDuration = (tBreakOn ? tBreak : tWork) * 60;
  const dashArray = 402;
  const dashOffset = Math.round(dashArray * (1 - tLeft / totalDuration));

  // Get tasks for notifications today
  const todayStr = today();
  const dayIdx = new Date().getDay();
  const todayTasks = state.tasks.filter((t) => {
    if (t.type === 'd') return t.days?.includes(dayIdx);
    if (t.type === 'u') return t.date === todayStr;
    return false;
  });

  return (
    <div className="sec on">
      <div className="lbl">Modo foco</div>
      
      {/* Mode selectors */}
      <div className="mpills">
        <div 
          className={`mpill ${activeMode === 'pomo' ? 'on' : ''}`}
          onClick={() => setMode(25, 5, 'pomo')}
        >
          Pomodoro 25/5
        </div>
        <div 
          className={`mpill ${activeMode === 'deep' ? 'on' : ''}`}
          onClick={() => setMode(50, 10, 'deep')}
        >
          Deep 50/10
        </div>
        <div 
          className={`mpill ${activeMode === 'sprint' ? 'on' : ''}`}
          onClick={() => setMode(15, 3, 'sprint')}
        >
          Sprint 15/3
        </div>
      </div>

      {/* Timer Circular Widget */}
      <div style={{ textAlign: 'center', padding: '10px 0 6px' }}>
        <div className="tcircle">
          <svg width="134" height="134" viewBox="0 0 134 134">
            <circle 
              cx="67" 
              cy="67" 
              r="64" 
              fill="none" 
              stroke="var(--ac)" 
              strokeWidth="3" 
              strokeDasharray={String(dashArray)} 
              strokeDashoffset={String(dashOffset)} 
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.1s linear' }}
            />
          </svg>
          <div className="tnum">{formatTime(tLeft)}</div>
          <div className="tlbl">{tBreakOn ? 'pausa' : 'foco'}</div>
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <button className="btn" onClick={resetTimer}>
            <i className="ti ti-refresh"></i> reiniciar
          </button>
          <button className="btn primary" onClick={toggleTimer}>
            <i className={`ti ${tRun ? 'ti-player-pause' : 'ti-player-play'}`}></i>
            {tRun ? 'pausar' : 'iniciar'}
          </button>
        </div>
      </div>

      {/* Reminders list */}
      <div className="lbl" style={{ marginTop: '14px' }}>
        <i className="ti ti-bell"></i>Lembretes
      </div>
      
      <div id="notif-list">
        {todayTasks.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--muted)', padding: '6px 0' }}>
            Nenhuma tarefa hoje.
          </div>
        ) : (
          todayTasks.map((t) => {
            const isNotifOn = !!state.notifs[t.id];
            return (
              <div key={t.id} className="notif-row">
                <div>
                  <div style={{ fontSize: '13px' }}>{t.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {t.time || 'Sem horário'}
                  </div>
                </div>
                <div 
                  className={`toggle ${isNotifOn ? 'on' : ''}`}
                  onClick={() => toggleNotif(t.id)}
                ></div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

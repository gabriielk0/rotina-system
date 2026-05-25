import { useState } from 'react';
import { useRoutineState, HistoryDay } from '../../hooks/useRoutineState';

const MOODS = ['😴', '😐', '🙂', '😊', '🤩'];
const MOODLBLS = ['Cansado', 'Neutro', 'Ok', 'Bem', 'Ótimo'];

interface HistoryTabProps {
  routineState: ReturnType<typeof useRoutineState>;
}

export default function HistoryTab({ routineState }: HistoryTabProps) {
  const { state, setHRange, calcStreak } = routineState;
  const [openCardId, setOpenCardId] = useState<string | null>(null);

  const data = state.history.slice(-state.hRange);
  const totalXP = state.history.reduce((sum, item) => sum + item.xp, 0) + state.xp;
  const streak = calcStreak();
  const avg = state.history.length
    ? Math.round((state.history.reduce((sum, item) => sum + item.done, 0) / state.history.length) * 10) / 10
    : 0;
  const best = state.history.length
    ? state.history.reduce((bestDay, item) => item.done > bestDay.done ? item : bestDay, state.history[0])
    : { done: 0 };

  const doneRate = state.history.length
    ? Math.round((state.history.reduce((sum, item) => sum + (item.total ? item.done / item.total : 0), 0) / state.history.length) * 100)
    : 0;
  const avgMood = state.history.length
    ? state.history.reduce((sum, item) => sum + item.mood, 0) / state.history.length
    : 2;

  const formatDateLabel = (dateStr: string) => {
    // Input format YYYY-MM-DD
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}`;
  };

  const getDayName = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return '';
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return dayNames[d.getDay()];
  };

  // --- SVG Charts Calculations ---
  
  // 1. Tasks Bar Chart
  const renderTasksChart = () => {
    if (data.length === 0) return <div style={{ fontSize: '11px', color: 'var(--muted)', textAlign: 'center', paddingTop: '40px' }}>Sem dados</div>;
    
    const svgW = 400;
    const svgH = 150;
    const paddingLeft = 25;
    const paddingRight = 10;
    const paddingTop = 10;
    const paddingBottom = 20;
    
    const gW = svgW - paddingLeft - paddingRight;
    const gH = svgH - paddingTop - paddingBottom;
    
    const maxVal = Math.max(...data.map(d => d.total), 5);
    const stepSize = Math.max(1, Math.round(maxVal / 4));
    
    // Y Grid lines and ticks
    const yGridLines = [];
    for (let val = 0; val <= maxVal; val += stepSize) {
      const y = paddingTop + gH - (val / maxVal) * gH;
      yGridLines.push(
        <g key={val}>
          <line x1={paddingLeft} y1={y} x2={svgW - paddingRight} y2={y} stroke="rgba(127,119,221,0.06)" strokeWidth="1" />
          <text x={paddingLeft - 5} y={y + 3} fontSize="8" fill="#888" textAnchor="end">{val}</text>
        </g>
      );
    }

    // Bars
    const bars: React.ReactNode[] = [];
    const len = data.length;
    const barW = (gW / len) * 0.5;
    
    data.forEach((d, idx) => {
      const xCenter = paddingLeft + ((idx + 0.5) / len) * gW;
      const hTotal = (d.total / maxVal) * gH;
      const hDone = (d.done / maxVal) * gH;
      
      const yTotal = paddingTop + gH - hTotal;
      const yDone = paddingTop + gH - hDone;

      // Label interval
      const showLabel = len <= 7 || (len <= 14 && idx % 2 === 0) || (idx % 5 === 0);
      
      bars.push(
        <g key={idx}>
          {/* Total tasks (Background) */}
          <rect 
            x={xCenter - barW/2} 
            y={yTotal} 
            width={barW} 
            height={hTotal} 
            rx="3" 
            fill="rgba(127,119,221,0.13)" 
          />
          {/* Completed tasks (Foreground) */}
          <rect 
            x={xCenter - barW/2} 
            y={yDone} 
            width={barW} 
            height={hDone} 
            rx="3" 
            fill="#7F77DD" 
          />
          {/* X Label */}
          {showLabel && (
            <text 
              x={xCenter} 
              y={svgH - 5} 
              fontSize="8" 
              fill="#888" 
              textAnchor="middle"
            >
              {formatDateLabel(d.date)}
            </text>
          )}
        </g>
      );
    });

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ overflow: 'visible' }}>
        {yGridLines}
        {bars}
      </svg>
    );
  };

  // 2. Mood Line Chart
  const renderMoodChart = () => {
    if (data.length === 0) return <div style={{ fontSize: '11px', color: 'var(--muted)', textAlign: 'center', paddingTop: '40px' }}>Sem dados</div>;
    
    const svgW = 400;
    const svgH = 120;
    const paddingLeft = 30;
    const paddingRight = 10;
    const paddingTop = 10;
    const paddingBottom = 20;
    
    const gW = svgW - paddingLeft - paddingRight;
    const gH = svgH - paddingTop - paddingBottom;

    // Y Grid lines and Mood emoji ticks
    const yGridLines = [];
    for (let val = 0; val <= 4; val++) {
      const y = paddingTop + gH - (val / 4) * gH;
      yGridLines.push(
        <g key={val}>
          <line x1={paddingLeft} y1={y} x2={svgW - paddingRight} y2={y} stroke="rgba(127,119,221,0.06)" strokeWidth="1" />
          <text x={paddingLeft - 8} y={y + 3} fontSize="9" textAnchor="end">{MOODS[val]}</text>
        </g>
      );
    }

    // Line points path
    const points: { x: number; y: number }[] = [];
    const len = data.length;
    
    data.forEach((d, idx) => {
      // Avoid division by zero if len is 1
      const x = paddingLeft + (len > 1 ? (idx / (len - 1)) * gW : gW / 2);
      const y = paddingTop + gH - (d.mood / 4) * gH;
      points.push({ x, y });
    });

    let linePath = '';
    let areaPath = '';
    
    if (points.length > 0) {
      linePath = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        linePath += ` L ${points[i].x} ${points[i].y}`;
      }
      
      // Close the area for gradient fill
      areaPath = `${linePath} L ${points[points.length - 1].x} ${paddingTop + gH} L ${points[0].x} ${paddingTop + gH} Z`;
    }

    const circles = points.map((p, idx) => {
      const showLabel = len <= 7 || (len <= 14 && idx % 2 === 0) || (idx % 5 === 0);
      return (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="3" fill="#EF9F27" />
          {showLabel && (
            <text 
              x={p.x} 
              y={svgH - 5} 
              fontSize="8" 
              fill="#888" 
              textAnchor="middle"
            >
              {formatDateLabel(data[idx].date)}
            </text>
          )}
        </g>
      );
    });

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ overflow: 'visible' }}>
        {yGridLines}
        {points.length > 0 && (
          <>
            {/* Shaded Area */}
            <path d={areaPath} fill="rgba(239, 159, 39, 0.08)" />
            {/* Smooth Line */}
            <path d={linePath} fill="none" stroke="#EF9F27" strokeWidth="2.5" />
          </>
        )}
        {circles}
      </svg>
    );
  };

  return (
    <div className="sec on">
      {/* Stats Cards Grid */}
      <div className="sgrid">
        <div className="scard">
          <div className="sval">{totalXP}</div>
          <div className="slbl">XP total</div>
        </div>
        <div className="scard">
          <div className="sval">{streak}</div>
          <div className="slbl">Streak atual</div>
        </div>
        <div className="scard">
          <div className="sval">{avg}</div>
          <div className="slbl">Tarefas/dia</div>
        </div>
        <div className="scard">
          <div className="sval">{best.done}</div>
          <div className="slbl">Melhor dia</div>
        </div>
      </div>

      {/* Date Range Selection */}
      <div className="rbtns">
        <div 
          className={`rbtn ${state.hRange === 7 ? 'on' : ''}`}
          onClick={() => setHRange(7)}
        >
          7 dias
        </div>
        <div 
          className={`rbtn ${state.hRange === 14 ? 'on' : ''}`}
          onClick={() => setHRange(14)}
        >
          14 dias
        </div>
        <div 
          className={`rbtn ${state.hRange === 30 ? 'on' : ''}`}
          onClick={() => setHRange(30)}
        >
          30 dias
        </div>
      </div>

      {/* Custom Tasks completed chart */}
      <div className="lbl">
        <i className="ti ti-chart-bar"></i>Tarefas por dia
      </div>
      <div style={{ position: 'relative', width: '100%', height: '150px', marginBottom: '14px' }}>
        {renderTasksChart()}
      </div>

      {/* Custom Mood chart */}
      <div className="lbl">
        <i className="ti ti-mood-smile"></i>Humor
      </div>
      <div style={{ position: 'relative', width: '100%', height: '120px', marginBottom: '14px' }}>
        {renderMoodChart()}
      </div>

      {/* Accordion Daily logs */}
      <div className="lbl">
        <i className="ti ti-calendar"></i>Por dia
      </div>
      <div id="hist-days">
        {[...data].reverse().slice(0, 10).map((d) => {
          const pct = d.total ? Math.round((d.done / d.total) * 100) : 0;
          const isCardOpen = openCardId === d.date;
          
          return (
            <div
              key={d.date}
              className={`dcard ${isCardOpen ? 'open' : ''}`}
              onClick={() => setOpenCardId(isCardOpen ? null : d.date)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500' }}>
                    {getDayName(d.date)}, {formatDateLabel(d.date)}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {d.done}/{d.total} tarefas · +{d.xp} XP
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '18px' }}>{MOODS[d.mood]}</span>
                  <span className="xpbadge">{pct}%</span>
                </div>
              </div>
              
              <div className="pbar" style={{ marginTop: '7px' }}>
                <div className="pfill" style={{ width: `${pct}%` }}></div>
              </div>
              
              <div className="ddetail">
                <div className="drow">
                  <span style={{ color: 'var(--muted)' }}>Humor</span>
                  <span>{MOODS[d.mood]} {MOODLBLS[d.mood]}</span>
                </div>
                <div className="drow">
                  <span style={{ color: 'var(--muted)' }}>Hábitos</span>
                  <span>{d.habits}/4</span>
                </div>
                <div className="drow">
                  <span style={{ color: 'var(--muted)' }}>XP</span>
                  <span style={{ color: 'var(--ac2)' }}>+{d.xp}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Insights Section */}
      <div className="lbl" style={{ marginTop: '10px' }}>
        <i className="ti ti-bulb"></i>Insights
      </div>
      <div id="insights">
        <div className="icard">
          <div className="lbl" style={{ margin: '0 0 4px' }}>
            <i className="ti ti-flame"></i>Streak
          </div>
          <div className="ibody">
            {streak} dia{streak !== 1 ? 's' : ''} consecutivo{streak !== 1 ? 's' : ''}.{' '}
            {streak >= 7
              ? 'Semana completa! 🏆'
              : streak >= 3
              ? 'Continue assim!'
              : 'Abrir o app todo dia é o hábito mais importante.'}
          </div>
        </div>

        <div className="icard">
          <div className="lbl" style={{ margin: '0 0 4px' }}>
            <i className="ti ti-chart-bar"></i>Taxa de conclusão
          </div>
          <div className="ibody">
            {doneRate}% das tarefas concluídas.{' '}
            {doneRate >= 70
              ? 'Excelente!'
              : doneRate >= 40
              ? 'Bom ritmo, continue.'
              : 'Tente reduzir o número de tarefas por dia.'}
          </div>
        </div>

        <div className="icard">
          <div className="lbl" style={{ margin: '0 0 4px' }}>
            <i className="ti ti-mood-smile"></i>Humor médio
          </div>
          <div className="ibody">
            Seu humor médio é &quot;{MOODLBLS[Math.round(avgMood)]}&quot;.{' '}
            {avgMood >= 3 ? 'Você está bem! 😊' : 'Cuide-se. Hábitos ajudam o humor.'}
          </div>
        </div>

        <div className="icard">
          <div className="lbl" style={{ margin: '0 0 4px' }}>
            <i className="ti ti-bulb"></i>Dica
          </div>
          <div className="ibody">
            {state.water >= 8
              ? 'Você está bem hidratado! Isso ajuda na concentração.'
              : 'Tente beber pelo menos 8 copos de água por dia.'}
          </div>
        </div>
      </div>
    </div>
  );
}

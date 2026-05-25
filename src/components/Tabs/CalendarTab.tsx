import { useState } from 'react';
import { dateKey, today, useRoutineState } from '../../hooks/useRoutineState';
import TaskRow from '../TaskRow';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];
const WEEKDAYS_HEADER = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

interface CalendarTabProps {
  routineState: ReturnType<typeof useRoutineState>;
}

export default function CalendarTab({ routineState }: CalendarTabProps) {
  const { state, toggleTask, deleteTask, setCalSelDay } = routineState;

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const shiftMonth = (d: number) => {
    let m = currentMonth + d;
    let y = currentYear;
    if (m > 11) {
      m = 0;
      y++;
    } else if (m < 0) {
      m = 11;
      y--;
    }
    setCurrentMonth(m);
    setCurrentYear(y);
  };

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const todayStr = today();

  const getTasksForDate = (year: number, month: number, day: number) => {
    const d = new Date(year, month, day);
    const dStr = dateKey(d);
    const dIdx = d.getDay();
    return state.tasks.filter(t => {
      if (t.type === 'd') return t.days?.includes(dIdx);
      if (t.type === 'u') return t.date === dStr;
      return false;
    });
  };

  // Get tasks for the inspected day (if one is selected)
  const getInspectedDayData = () => {
    if (!state.calSelDay) return null;
    const parts = state.calSelDay.split('-');
    if (parts.length !== 3) return null;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dateObj = new Date(y, m, d);
    const tasks = getTasksForDate(y, m, d);
    return {
      dateLabel: dateObj.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }),
      tasks,
      dateStr: state.calSelDay
    };
  };

  const inspectedDay = getInspectedDayData();

  return (
    <div className="sec on">
      {/* Month Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <button className="btn" onClick={() => shiftMonth(-1)} style={{ padding: '6px 10px' }}>
          <i className="ti ti-chevron-left"></i>
        </button>
        <span style={{ fontSize: '13px', fontWeight: '500' }}>
          {MONTHS[currentMonth]} {currentYear}
        </span>
        <button className="btn" onClick={() => shiftMonth(1)} style={{ padding: '6px 10px' }}>
          <i className="ti ti-chevron-right"></i>
        </button>
      </div>

      {/* Week Header */}
      <div className="calheader">
        {WEEKDAYS_HEADER.map((d, i) => (
          <div key={i} className="calhlbl">{d}</div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="calgrid">
        {/* Empty spacers for firstDay offset */}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} style={{ visibility: 'hidden' }}></div>
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const cellDate = new Date(currentYear, currentMonth, day);
          const cellDateStr = dateKey(cellDate);
          const dayTasks = getTasksForDate(currentYear, currentMonth, day);
          const isCellToday = cellDateStr === todayStr;
          const isCellSelected = cellDateStr === state.calSelDay;

          return (
            <div
              key={day}
              className={`calday ${isCellToday ? 'today' : ''} ${isCellSelected ? 'on' : ''}`}
              onClick={() => setCalSelDay(cellDateStr)}
            >
              <div className="caldaynum">{day}</div>
              {dayTasks.slice(0, 2).map(t => (
                <div key={t.id} className="caltask">
                  {t.name}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Selected Day Details Section */}
      {inspectedDay && (
        <div style={{ marginTop: '12px' }}>
          <div className="lbl" style={{ margin: '6px 0' }}>
            {inspectedDay.dateLabel}
          </div>
          <div>
            {inspectedDay.tasks.length === 0 ? (
              <div style={{ fontSize: '12px', color: 'var(--muted)', padding: '6px 0' }}>
                Nenhuma tarefa neste dia.
              </div>
            ) : (
              inspectedDay.tasks.map(t => (
                <TaskRow
                  key={t.id}
                  task={t}
                  dateStr={inspectedDay.dateStr}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

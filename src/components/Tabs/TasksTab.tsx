import { getWeekDates, dateKey, today, useRoutineState, Task } from '../../hooks/useRoutineState';
import TaskRow from '../TaskRow';

const DAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const BLOCKS: { key: Task['block']; label: string }[] = [
  { key: 'manha', label: '☀️ Manhã' },
  { key: 'tarde', label: '🌤 Tarde' },
  { key: 'noite', label: '🌙 Noite' },
  { key: 'livre', label: '📌 Livre' }
];

interface TasksTabProps {
  routineState: ReturnType<typeof useRoutineState>;
  onOpenTaskModal: () => void;
}

export default function TasksTab({ routineState, onOpenTaskModal }: TasksTabProps) {
  const {
    state,
    toggleTask,
    deleteTask,
    resetUnicas,
    setSelDay,
    shiftWeek,
  } = routineState;

  const dates = getWeekDates(state.weekOffset);
  const s = dates[0];
  const e = dates[6];
  const weekLabel = `${s.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} – ${e.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`;

  const selectedDate = dates[state.selDay];
  const selectedDateStr = dateKey(selectedDate);
  const todayStr = today();

  // Helper to filter tasks for a given day index and date string
  const getTasksFor = (dayIdx: number, dStr: string) => {
    return state.tasks.filter(t => {
      if (t.type === 'd') return t.days?.includes(dayIdx);
      if (t.type === 'u') return t.date === dStr;
      return false;
    });
  };

  const todayTasks = getTasksFor(state.selDay, selectedDateStr);
  const doneTasks = todayTasks.filter(t => !!(t.done && t.done[selectedDateStr]));
  const doneCount = doneTasks.length;
  const progressPct = todayTasks.length > 0 ? Math.round((doneCount / todayTasks.length) * 100) : 0;

  return (
    <div className="sec on">
      {/* Header Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button className="btn" onClick={() => shiftWeek(-1)} style={{ padding: '6px 10px' }}>
            <i className="ti ti-chevron-left"></i>
          </button>
          <button className="btn" onClick={() => shiftWeek(1)} style={{ padding: '6px 10px' }}>
            <i className="ti ti-chevron-right"></i>
          </button>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{weekLabel}</span>
        <button className="btn" onClick={onOpenTaskModal}>
          <i className="ti ti-plus"></i> tarefa
        </button>
      </div>

      {/* Week Days List */}
      <div className="wdays">
        {dates.map((d, i) => {
          const dStr = dateKey(d);
          const hasTasks = getTasksFor(i, dStr).length > 0;
          const isToday = dStr === todayStr;
          const isSelected = i === state.selDay;

          return (
            <div
              key={i}
              className={`wday ${isSelected ? 'on' : ''} ${isToday ? 'today' : ''} ${hasTasks ? 'has' : ''}`}
              onClick={() => setSelDay(i)}
            >
              <span>{DAYS_SHORT[i]}</span>
              <span className="dn">{d.getDate()}</span>
              <span className="dot"></span>
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="pbar">
        <div className="pfill" style={{ width: `${progressPct}%` }}></div>
      </div>
      <div className="plbl">{doneCount} / {todayTasks.length} concluídas</div>

      {/* Block Task Groups */}
      {BLOCKS.map(block => {
        const blockTasks = todayTasks.filter(t => t.block === block.key);
        if (blockTasks.length === 0) return null;

        return (
          <div key={block.key} id={`block-${block.key}`}>
            <div className="lbl">{block.label}</div>
            {blockTasks.map(t => (
              <TaskRow
                key={t.id}
                task={t}
                dateStr={selectedDateStr}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))}
          </div>
        );
      })}

      {todayTasks.length === 0 && (
        <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--muted)', padding: '24px 0' }}>
          Nenhuma tarefa neste dia.
        </div>
      )}

      <button className="addbtn" style={{ marginTop: '12px' }} onClick={resetUnicas}>
        <i className="ti ti-refresh"></i> resetar tarefas únicas do dia
      </button>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { today, today as getTodayStr, dateKey, useRoutineState } from '../../hooks/useRoutineState';
import TaskRow from '../TaskRow';

const PHRASES = [
  'Pequenos passos, grandes conquistas.',
  'Foque no que você controla.',
  'Um hábito de cada vez.',
  'Consistência bate intensidade.',
  'Cada tarefa concluída é uma vitória.',
  'Hoje é uma nova chance.',
  'Disciplina é liberdade.',
  'Comece. O resto vem depois.'
];

const MOODS = ['😴', '😐', '🙂', '😊', '🤩'];
const MOODLBLS = ['Cansado', 'Neutro', 'Ok', 'Bem', 'Ótimo'];

interface HomeTabProps {
  routineState: ReturnType<typeof useRoutineState>;
  onOpenTaskModal: () => void;
}

export default function HomeTab({ routineState, onOpenTaskModal }: HomeTabProps) {
  const { 
    state, 
    toggleTask, 
    deleteTask,
    updateWater, 
    setMood, 
    calcStreak, 
    showToast 
  } = routineState;
  
  const todayStr = getTodayStr();
  const dayIdx = new Date().getDay();
  const phrase = PHRASES[new Date().getDate() % PHRASES.length];

  // Filter tasks for today
  const todayTasks = state.tasks.filter(t => {
    if (t.type === 'd') return t.days?.includes(dayIdx);
    if (t.type === 'u') return t.date === todayStr;
    return false;
  });

  const doneCount = todayTasks.filter(t => !!(t.done && t.done[todayStr])).length;

  const handleWaterClick = (idx: number) => {
    const newVal = state.water === idx + 1 ? idx : idx + 1;
    updateWater(newVal);
  };

  const handleMoodClick = (idx: number) => {
    setMood(idx);
    showToast(`Humor: ${MOODLBLS[idx]}`);
  };

  return (
    <div className="sec on">
      {/* Phrase Card */}
      <div className="phrase-card">
        <div className="phrase-txt">{phrase}</div>
      </div>

      {/* Streak and Done Banner */}
      <div className="streak-banner">
        <span style={{ fontSize: '22px' }}>🔥</span>
        <div>
          <div id="streak-val" style={{ fontSize: '14px', fontWeight: '500', color: 'var(--amber)' }}>
            {calcStreak()} dias
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>streak atual</div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: '13px', fontWeight: '500' }}>
            {doneCount}/{todayTasks.length}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>tarefas hoje</div>
        </div>
      </div>

      {/* Water Today section */}
      <div className="lbl">
        <i className="ti ti-droplet"></i>Água hoje
      </div>
      <div className="wglass-row">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={`wglass ${i < state.water ? 'on' : ''}`}
            onClick={() => handleWaterClick(i)}
          >
            💧
          </div>
        ))}
      </div>

      {/* Mood section */}
      <div className="lbl">
        <i className="ti ti-mood-smile"></i>Como você está?
      </div>
      <div className="mrow">
        {MOODS.map((m, i) => (
          <button
            key={i}
            className={`mbtn ${state.mood === i ? 'on' : ''}`}
            onClick={() => handleMoodClick(i)}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Today's Tasks */}
      <div className="lbl">
        <i className="ti ti-checks"></i>Tarefas de hoje
      </div>
      <div>
        {todayTasks.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--muted)', padding: '8px 0', textAlign: 'center' }}>
            Nenhuma tarefa agendada para hoje.
          </div>
        ) : (
          todayTasks.slice(0, 5).map(t => (
            <TaskRow
              key={t.id}
              task={t}
              dateStr={todayStr}
              onToggle={toggleTask}
              onDelete={deleteTask}
              mini={true}
            />
          ))
        )}
      </div>

      <div className="addbtn" onClick={onOpenTaskModal}>
        <i className="ti ti-plus"></i> nova tarefa
      </div>
    </div>
  );
}

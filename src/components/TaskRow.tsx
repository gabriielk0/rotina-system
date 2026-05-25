import { useState } from 'react';
import { Task } from '../hooks/useRoutineState';

interface TaskRowProps {
  task: Task;
  dateStr: string;
  onToggle: (id: string, dateStr: string) => void;
  onDelete?: (id: string) => void;
  mini?: boolean;
}

export default function TaskRow({ task, dateStr, onToggle, onDelete, mini = false }: TaskRowProps) {
  const [pulse, setPulse] = useState(false);
  const done = !!(task.done && task.done[dateStr]);

  const handleToggle = (e: React.MouseEvent) => {
    // Avoid double toggle if clicking delete button
    if ((e.target as HTMLElement).classList.contains('delbtn')) {
      return;
    }
    
    setPulse(true);
    setTimeout(() => setPulse(false), 350);
    
    onToggle(task.id, dateStr);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(task.id);
    }
  };

  return (
    <div 
      className={`trow ${done ? 'done' : ''} ${pulse ? 'pulse' : ''}`}
      onClick={handleToggle}
    >
      <div className={`chk ${done ? 'on' : ''}`}>
        {done && <i className="ti ti-check"></i>}
      </div>
      <span className="ttxt">{task.name}</span>
      <div className="tmeta">
        <span className="xpbadge">+{task.xp} XP</span>
        {!mini && <span className="tbadge">{task.type === 'd' ? '🔁' : '⚡'}</span>}
        {onDelete && (
          <span className="delbtn" onClick={handleDelete}>✕</span>
        )}
      </div>
    </div>
  );
}

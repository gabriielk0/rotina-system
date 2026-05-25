import { useState } from 'react';
import { Task } from '../../hooks/useRoutineState';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, block: Task['block'], time: string, xp: number, type: 'u' | 'd', days: number[]) => void;
  defaultSelDay: number;
}

const DAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function TaskModal({ isOpen, onClose, onSave, defaultSelDay }: TaskModalProps) {
  const [type, setType] = useState<'u' | 'd'>('u');
  const [name, setName] = useState('');
  const [block, setBlock] = useState<Task['block']>('manha');
  const [time, setTime] = useState('');
  const [xp, setXp] = useState(10);
  const [selectedDays, setSelectedDays] = useState<number[]>([defaultSelDay]);

  if (!isOpen) return null;

  const handleDayToggle = (dayIdx: number) => {
    setSelectedDays(prev => 
      prev.includes(dayIdx) ? prev.filter(d => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    
    if (type === 'd' && selectedDays.length === 0) {
      alert('Selecione ao menos um dia');
      return;
    }

    onSave(trimmed, block, time.trim(), xp, type, selectedDays);
    
    // Reset form
    setName('');
    setTime('');
    setBlock('manha');
    setXp(10);
    setSelectedDays([defaultSelDay]);
    setType('u');
    onClose();
  };

  return (
    <div className="overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>Nova tarefa</h3>
        <div className="tprow">
          <div 
            className={`tppill ${type === 'u' ? 'on' : ''}`} 
            onClick={() => setType('u')}
          >
            ⚡ Única
          </div>
          <div 
            className={`tppill ${type === 'd' ? 'on' : ''}`} 
            onClick={() => setType('d')}
          >
            🔁 Diária
          </div>
        </div>
        
        <div className="frow">
          <div className="flbl">Nome</div>
          <input 
            className="finput" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Revisar contrato"
          />
        </div>
        
        <div className="frow">
          <div className="flbl">Bloco</div>
          <select 
            className="finput" 
            value={block}
            onChange={(e) => setBlock(e.target.value as Task['block'])}
          >
            <option value="manha">Manhã</option>
            <option value="tarde">Tarde</option>
            <option value="noite">Noite</option>
            <option value="livre">Livre</option>
          </select>
        </div>
        
        <div className="frow">
          <div className="flbl">Horário (opcional)</div>
          <input 
            className="finput" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="Ex: 14:00"
          />
        </div>
        
        {type === 'd' && (
          <div className="frow">
            <div className="flbl">Repetir nos dias</div>
            <div className="dchks">
              {DAYS_SHORT.map((day, idx) => (
                <div
                  key={day}
                  className={`dchk ${selectedDays.includes(idx) ? 'on' : ''}`}
                  onClick={() => handleDayToggle(idx)}
                >
                  {day}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="frow">
          <div className="flbl">XP</div>
          <select 
            className="finput" 
            value={xp}
            onChange={(e) => setXp(Number(e.target.value))}
          >
            <option value="5">5 XP — Fácil</option>
            <option value="10">10 XP — Normal</option>
            <option value="20">20 XP — Difícil</option>
            <option value="30">30 XP — Épico</option>
          </select>
        </div>
        
        <div className="mbtns">
          <button className="mbtnx" onClick={onClose}>cancelar</button>
          <button className="mbtnx primary" onClick={handleSave}>salvar</button>
        </div>
      </div>
    </div>
  );
}

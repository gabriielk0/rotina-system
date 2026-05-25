import { useState } from 'react';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, icon: string, cost: number) => void;
}

export default function RewardModal({ isOpen, onClose, onSave }: RewardModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🎁');
  const [cost, setCost] = useState(50);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    onSave(trimmedName, icon.trim() || '🎁', Math.max(1, cost));
    
    // Reset form
    setName('');
    setIcon('🎁');
    setCost(50);
    onClose();
  };

  return (
    <div className="overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>Nova recompensa</h3>
        <div className="frow">
          <div className="flbl">Nome</div>
          <input 
            className="finput" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: X-Burguer"
          />
        </div>
        <div className="frow">
          <div className="flbl">Emoji</div>
          <input 
            className="finput" 
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
          />
        </div>
        <div className="frow">
          <div className="flbl">Custo (XP)</div>
          <input 
            className="finput" 
            type="number"
            min="1"
            value={cost}
            onChange={(e) => setCost(Number(e.target.value))}
          />
        </div>
        <div className="mbtns">
          <button className="mbtnx" onClick={onClose}>cancelar</button>
          <button className="mbtnx primary" onClick={handleSave}>salvar</button>
        </div>
      </div>
    </div>
  );
}

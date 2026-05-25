import { useState } from 'react';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, cat: string, qty: string) => void;
}

export default function ShopModal({ isOpen, onClose, onSave }: ShopModalProps) {
  const [name, setName] = useState('');
  const [cat, setCat] = useState('Mercado');
  const [qty, setQty] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    onSave(trimmedName, cat, qty.trim());
    
    // Reset form
    setName('');
    setCat('Mercado');
    setQty('');
    onClose();
  };

  return (
    <div className="overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>Novo item</h3>
        <div className="frow">
          <div className="flbl">Item</div>
          <input 
            className="finput" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Arroz 5kg"
          />
        </div>
        <div className="frow">
          <div className="flbl">Categoria</div>
          <select 
            className="finput" 
            value={cat}
            onChange={(e) => setCat(e.target.value)}
          >
            <option>Mercado</option>
            <option>Farmácia</option>
            <option>Padaria</option>
            <option>Outros</option>
          </select>
        </div>
        <div className="frow">
          <div className="flbl">Qtd</div>
          <input 
            className="finput" 
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="Ex: 2"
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

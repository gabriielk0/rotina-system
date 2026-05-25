import { useEffect, useState } from 'react';
import { Badge, LEVELS } from '../hooks/useRoutineState';

interface HeaderProps {
  xp: number;
  badges: Badge[];
  getLvl: () => { min: number; max: number; name: string };
  getLvlIndex: () => number;
}

export default function Header({ xp, badges, getLvl, getLvlIndex }: HeaderProps) {
  const [greeting, setGreeting] = useState('Olá 👋');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Bom dia 👋' : h < 18 ? 'Boa tarde 👋' : 'Boa noite 👋');
    
    // Capitalize first letter of weekday
    const rawDate = new Date().toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
    });
    setDateStr(rawDate.charAt(0).toUpperCase() + rawDate.slice(1));
  }, []);

  const lvl = getLvl();
  const lvlIdx = getLvlIndex();
  const nextLvl = LEVELS[lvlIdx] || lvl;
  const pct = nextLvl.min > lvl.min
    ? Math.min(100, Math.round(((xp - lvl.min) / (nextLvl.min - lvl.min)) * 100))
    : 100;

  return (
    <div className="hdr">
      <div className="hdr-row">
        <div>
          <div style={{ fontSize: '16px', fontWeight: '500' }}>{greeting}</div>
          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{dateStr}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '18px', fontWeight: '500', color: 'var(--ac2)' }}>{xp} XP</div>
          <div style={{ fontSize: '10px', color: 'var(--muted)' }}>Nível {lvlIdx} — {lvl.name}</div>
        </div>
      </div>
      <div className="xp-wrap">
        <div className="xp-fill" style={{ width: `${pct}%` }}></div>
      </div>
      {badges.length > 0 && (
        <div className="badges">
          {badges.map((b) => (
            <span key={b.id} className="bpill">
              {b.ico} {b.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

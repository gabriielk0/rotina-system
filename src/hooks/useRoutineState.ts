import { useState, useEffect } from 'react';

export interface Task {
  id: string;
  name: string;
  block: 'manha' | 'tarde' | 'noite' | 'livre';
  time?: string;
  xp: number;
  type: 'd' | 'u'; // d = diaria, u = unica
  days?: number[]; // [0,1,2,3,4,5,6] (dom, seg, ...) for daily tasks
  date?: string; // YYYY-MM-DD for unique tasks
  done: Record<string, boolean>; // YYYY-MM-DD -> boolean
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  streak: number;
  done: boolean;
}

export interface Reward {
  id: string;
  name: string;
  icon: string;
  cost: number;
  claimed: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  cat: string;
  qty?: string;
  done: boolean;
}

export interface Badge {
  id: string;
  ico: string;
  name: string;
}

export interface HistoryDay {
  date: string; // ISO String YYYY-MM-DD
  total: number;
  done: number;
  mood: number;
  xp: number;
  habits: number;
}

export interface RoutineState {
  xp: number;
  weekOffset: number;
  selDay: number;
  calOffset: number;
  calSelDay: string | null;
  mood: number;
  water: number;
  hRange: number;
  taskType: 'u' | 'd';
  tasks: Task[];
  habits: Habit[];
  rewards: Reward[];
  shop: ShopItem[];
  badges: Badge[];
  notifs: Record<string, boolean>;
  history: HistoryDay[];
}

export const LEVELS = [
  { min: 0, max: 100, name: 'Iniciante' },
  { min: 100, max: 250, name: 'Disciplinado' },
  { min: 250, max: 500, name: 'Focado' },
  { min: 500, max: 1000, name: 'Veterano' },
  { min: 1000, max: 99999, name: 'Lendário' }
];

export const BADGE_DEFS = [
  { id: 'first', ico: '⚡', name: 'Primeira tarefa' },
  { id: 'xp100', ico: '💜', name: '100 XP' },
  { id: 'xp500', ico: '👑', name: '500 XP' },
  { id: 'streak3', ico: '🔥', name: '3 dias streak' },
  { id: 'habit7', ico: '🌿', name: '7 hábitos seguidos' },
  { id: 'water', ico: '💧', name: 'Hidratado' }
];

export function dateKey(d: Date): string {
  // Format as YYYY-MM-DD using local time zone
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function today(): string {
  return dateKey(new Date());
}

export function getWeekDates(offset: number): Date[] {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay() + offset * 7);
  d.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return x;
  });
}

function genHist(): HistoryDay[] {
  const h: HistoryDay[] = [];
  const todayDate = new Date();
  for (let i = 29; i >= 1; i--) {
    const d = new Date(todayDate);
    d.setDate(todayDate.getDate() - i);
    const total = Math.floor(Math.random() * 6) + 2;
    const done = Math.floor(Math.random() * total) + 1;
    h.push({
      date: dateKey(d),
      total,
      done,
      mood: Math.floor(Math.random() * 5),
      xp: done * 10 + Math.floor(Math.random() * 20),
      habits: Math.floor(Math.random() * 4),
    });
  }
  return h;
}

const DEFAULT_STATE: RoutineState = {
  xp: 0,
  weekOffset: 0,
  selDay: new Date().getDay(),
  calOffset: 0,
  calSelDay: null,
  mood: -1,
  water: 0,
  hRange: 7,
  taskType: 'u',
  tasks: [
    { id: 't1', name: 'Revisar e-mails', block: 'manha', time: '08:00', xp: 10, type: 'd', days: [1, 2, 3, 4, 5], done: {} },
    { id: 't2', name: 'Almoço', block: 'tarde', time: '12:00', xp: 5, type: 'd', days: [0, 1, 2, 3, 4, 5, 6], done: {} },
    { id: 't3', name: 'Estudo', block: 'noite', time: '19:00', xp: 20, type: 'd', days: [1, 2, 3, 4], done: {} },
  ],
  habits: [
    { id: 'h1', name: 'Água', icon: 'ti-droplet', streak: 0, done: false },
    { id: 'h2', name: 'Exercício', icon: 'ti-run', streak: 0, done: false },
    { id: 'h3', name: 'Leitura', icon: 'ti-book', streak: 0, done: false },
    { id: 'h4', name: 'Meditação', icon: 'ti-leaf', streak: 0, done: false },
  ],
  rewards: [
    { id: 'r1', name: 'Lanche especial', icon: '🍔', cost: 50, claimed: false },
    { id: 'r2', name: 'Dia de descanso', icon: '😴', cost: 200, claimed: false },
    { id: 'r3', name: 'Cinema', icon: '🎬', cost: 150, claimed: false },
  ],
  shop: [],
  badges: [],
  notifs: {},
  history: [], // Will generate after initial mount to avoid hydration mismatch
};

export function useRoutineState() {
  const [state, setState] = useState<RoutineState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const clearToast = () => {
    setToastMsg(null);
  };

  // Load state on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('rotina_v1');
      if (stored) {
        const parsed = JSON.parse(stored) as RoutineState;
        // Make sure date properties are fine
        setState(parsed);
      } else {
        // First time initialization: generate demo history
        setState(prev => ({
          ...prev,
          history: genHist()
        }));
      }
    } catch (e) {
      console.error('Failed to load state', e);
    }
    setIsLoaded(true);
  }, []);

  // Save state when it changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('rotina_v1', JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state', e);
    }
  }, [state, isLoaded]);

  // Derived state helpers
  const calcStreak = () => {
    let n = 0;
    const todayVal = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(todayVal);
      d.setDate(todayVal.getDate() - i);
      const dk = dateKey(d);
      
      const ts = state.tasks.filter(t => {
        if (t.type === 'd') return t.days?.includes(d.getDay());
        if (t.type === 'u') return t.date === dk;
        return false;
      });

      if (!ts.length) continue;
      
      const hasCompletedTask = ts.some(t => !!(t.done && t.done[dk]));
      if (hasCompletedTask) {
        n++;
      } else {
        break;
      }
    }
    return n;
  };

  const getLvl = () => {
    return LEVELS.find(l => state.xp >= l.min && state.xp < l.max) || LEVELS[LEVELS.length - 1];
  };

  const getLvlIndex = () => {
    const lvl = getLvl();
    return LEVELS.indexOf(lvl) + 1;
  };

  const checkBadges = (updatedXp: number, updatedTasks: Task[], updatedWater: number, updatedHabits: Habit[]) => {
    const newBadges = [...state.badges];
    let badgeAdded = false;

    const checks = [
      {
        id: 'first',
        ico: '⚡',
        name: 'Primeira tarefa',
        check: () => updatedTasks.some(t => Object.values(t.done || {}).includes(true))
      },
      {
        id: 'xp100',
        ico: '💜',
        name: '100 XP',
        check: () => updatedXp >= 100
      },
      {
        id: 'xp500',
        ico: '👑',
        name: '500 XP',
        check: () => updatedXp >= 500
      },
      {
        id: 'streak3',
        ico: '🔥',
        name: '3 dias streak',
        check: () => {
          // Calculate streak with current data
          let n = 0;
          const todayVal = new Date();
          for (let i = 0; i < 30; i++) {
            const d = new Date(todayVal);
            d.setDate(todayVal.getDate() - i);
            const dk = dateKey(d);
            const ts = updatedTasks.filter(t => {
              if (t.type === 'd') return t.days?.includes(d.getDay());
              if (t.type === 'u') return t.date === dk;
              return false;
            });
            if (!ts.length) continue;
            if (ts.some(t => !!(t.done && t.done[dk]))) n++;
            else break;
          }
          return n >= 3;
        }
      },
      {
        id: 'habit7',
        ico: '🌿',
        name: '7 hábitos seguidos',
        check: () => updatedHabits.some(h => h.streak >= 7)
      },
      {
        id: 'water',
        ico: '💧',
        name: 'Hidratado',
        check: () => updatedWater >= 8
      }
    ];

    checks.forEach(bDef => {
      if (!newBadges.find(b => b.id === bDef.id) && bDef.check()) {
        newBadges.push({ id: bDef.id, ico: bDef.ico, name: bDef.name });
        showToast(`🏆 Badge: ${bDef.name}!`);
        badgeAdded = true;
      }
    });

    return { newBadges, badgeAdded };
  };

  // Actions
  const toggleTask = (id: string, dateStr: string) => {
    const updatedTasks = state.tasks.map(t => {
      if (t.id === id) {
        const done = { ...t.done };
        const wasDone = !!done[dateStr];
        done[dateStr] = !wasDone;
        return { ...t, done };
      }
      return t;
    });

    const targetTask = state.tasks.find(t => t.id === id);
    if (!targetTask) return;

    const wasDone = !!(targetTask.done && targetTask.done[dateStr]);
    const xpChange = targetTask.xp;
    const newXp = wasDone ? Math.max(0, state.xp - xpChange) : state.xp + xpChange;

    if (!wasDone) {
      showToast(`✨ +${xpChange} XP — ${targetTask.name}`);
    }

    const { newBadges } = checkBadges(newXp, updatedTasks, state.water, state.habits);

    setState(prev => ({
      ...prev,
      xp: newXp,
      tasks: updatedTasks,
      badges: newBadges
    }));
  };

  const deleteTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  };

  const saveTask = (name: string, block: Task['block'], time: string, xp: number, type: 'u' | 'd', days: number[]) => {
    const id = 't' + Date.now();
    const newTask: Task = {
      id,
      name,
      block,
      time: time || undefined,
      xp,
      type,
      done: {}
    };

    if (type === 'u') {
      const dates = getWeekDates(state.weekOffset);
      newTask.date = dateKey(dates[state.selDay]);
    } else {
      newTask.days = days;
    }

    setState(prev => ({
      ...prev,
      tasks: [...prev.tasks, newTask]
    }));
  };

  const resetUnicas = () => {
    const dates = getWeekDates(state.weekOffset);
    const dk = dateKey(dates[state.selDay]);
    let xpDeducted = 0;

    const updatedTasks = state.tasks.map(t => {
      if (t.type === 'u' && t.date === dk && t.done[dk]) {
        xpDeducted += t.xp;
        const done = { ...t.done };
        delete done[dk];
        return { ...t, done };
      }
      return t;
    });

    showToast('🔄 Resetado');

    setState(prev => ({
      ...prev,
      xp: Math.max(0, prev.xp - xpDeducted),
      tasks: updatedTasks
    }));
  };

  const updateWater = (val: number) => {
    const newWater = Math.max(0, Math.min(12, val));
    const { newBadges } = checkBadges(state.xp, state.tasks, newWater, state.habits);
    setState(prev => ({
      ...prev,
      water: newWater,
      badges: newBadges
    }));
  };

  const setMood = (moodIdx: number) => {
    setState(prev => ({
      ...prev,
      mood: moodIdx
    }));
  };

  const toggleHabit = (id: string) => {
    const updatedHabits = state.habits.map(h => {
      if (h.id === id) {
        const newDone = !h.done;
        const newStreak = newDone ? h.streak + 1 : Math.max(0, h.streak - 1);
        return { ...h, done: newDone, streak: newStreak };
      }
      return h;
    });

    const target = state.habits.find(h => h.id === id);
    if (!target) return;

    const wasDone = target.done;
    const xpChange = 5;
    const newXp = wasDone ? Math.max(0, state.xp - xpChange) : state.xp + xpChange;

    if (!wasDone) {
      showToast(`💪 +5 XP — ${target.name}`);
    }

    const { newBadges } = checkBadges(newXp, state.tasks, state.water, updatedHabits);

    setState(prev => ({
      ...prev,
      xp: newXp,
      habits: updatedHabits,
      badges: newBadges
    }));
  };

  const toggleShop = (id: string) => {
    setState(prev => ({
      ...prev,
      shop: prev.shop.map(item => item.id === id ? { ...item, done: !item.done } : item)
    }));
  };

  const delShop = (id: string) => {
    setState(prev => ({
      ...prev,
      shop: prev.shop.filter(item => item.id !== id)
    }));
  };

  const saveShopItem = (name: string, cat: string, qty: string) => {
    const newItem: ShopItem = {
      id: 's' + Date.now(),
      name,
      cat,
      qty: qty || undefined,
      done: false
    };

    setState(prev => ({
      ...prev,
      shop: [...prev.shop, newItem]
    }));
  };

  const claimReward = (id: string) => {
    const target = state.rewards.find(r => r.id === id);
    if (!target || target.claimed || state.xp < target.cost) return;

    const updatedRewards = state.rewards.map(r => 
      r.id === id ? { ...r, claimed: true } : r
    );

    showToast(`🎉 ${target.name} resgatada!`);

    setState(prev => ({
      ...prev,
      xp: prev.xp - target.cost,
      rewards: updatedRewards
    }));
  };

  const saveReward = (name: string, icon: string, cost: number) => {
    const newReward: Reward = {
      id: 'r' + Date.now(),
      name,
      icon: icon || '🎁',
      cost,
      claimed: false
    };

    setState(prev => ({
      ...prev,
      rewards: [...prev.rewards, newReward]
    }));
  };

  const toggleNotif = (id: string) => {
    const active = !!state.notifs[id];
    const newNotifs = { ...state.notifs, [id]: !active };
    showToast(!active ? '🔔 Lembrete ativado' : '🔕 Lembrete desativado');
    setState(prev => ({
      ...prev,
      notifs: newNotifs
    }));
  };

  const awardFocusXp = () => {
    const xpChange = 10;
    const newXp = state.xp + xpChange;
    const { newBadges } = checkBadges(newXp, state.tasks, state.water, state.habits);
    showToast(`🎯 +${xpChange} XP — sessão concluída!`);
    setState(prev => ({
      ...prev,
      xp: newXp,
      badges: newBadges
    }));
  };

  const setHRange = (range: number) => {
    setState(prev => ({
      ...prev,
      hRange: range
    }));
  };

  const setSelDay = (dayIdx: number) => {
    setState(prev => ({
      ...prev,
      selDay: dayIdx
    }));
  };

  const shiftWeek = (offset: number) => {
    setState(prev => ({
      ...prev,
      weekOffset: prev.weekOffset + offset
    }));
  };

  const setCalSelDay = (dateStr: string | null) => {
    setState(prev => ({
      ...prev,
      calSelDay: dateStr
    }));
  };

  const shiftMonth = (offset: number) => {
    // Handling calendar month navigation in states calOffset
    setState(prev => ({
      ...prev,
      calOffset: prev.calOffset + offset
    }));
  };

  return {
    state,
    isLoaded,
    toastMsg,
    showToast,
    clearToast,
    calcStreak,
    getLvl,
    getLvlIndex,
    toggleTask,
    deleteTask,
    saveTask,
    resetUnicas,
    updateWater,
    setMood,
    toggleHabit,
    toggleShop,
    delShop,
    saveShopItem,
    claimReward,
    saveReward,
    toggleNotif,
    awardFocusXp,
    setHRange,
    setSelDay,
    shiftWeek,
    setCalSelDay,
    shiftMonth
  };
}

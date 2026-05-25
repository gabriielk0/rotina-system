export type TabType = 'home' | 'tasks' | 'cal' | 'habits' | 'focus' | 'shop' | 'history' | 'rewards';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs: { type: TabType; icon: string; label: string }[] = [
    { type: 'home', icon: 'ti-home', label: 'Início' },
    { type: 'tasks', icon: 'ti-checks', label: 'Tarefas' },
    { type: 'cal', icon: 'ti-calendar', label: 'Agenda' },
    { type: 'habits', icon: 'ti-repeat', label: 'Hábitos' },
    { type: 'focus', icon: 'ti-clock', label: 'Foco' },
    { type: 'shop', icon: 'ti-shopping-cart', label: 'Compras' },
    { type: 'history', icon: 'ti-chart-bar', label: 'Histórico' },
    { type: 'rewards', icon: 'ti-gift', label: 'Prêmios' },
  ];

  return (
    <div className="bnav">
      {tabs.map((tab) => (
        <div
          key={tab.type}
          className={`bni ${activeTab === tab.type ? 'on' : ''}`}
          onClick={() => onTabChange(tab.type)}
        >
          <i className={`ti ${tab.icon}`}></i>
          {tab.label}
        </div>
      ))}
    </div>
  );
}

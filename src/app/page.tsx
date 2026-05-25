"use client";

import { useState } from "react";
import { useRoutineState } from "../hooks/useRoutineState";
import Header from "../components/Header";
import BottomNav, { TabType } from "../components/BottomNav";
import Toast from "../components/Toast";

// Import Tabs
import HomeTab from "../components/Tabs/HomeTab";
import TasksTab from "../components/Tabs/TasksTab";
import CalendarTab from "../components/Tabs/CalendarTab";
import HabitsTab from "../components/Tabs/HabitsTab";
import FocusTab from "../components/Tabs/FocusTab";
import ShopTab from "../components/Tabs/ShopTab";
import HistoryTab from "../components/Tabs/HistoryTab";
import RewardsTab from "../components/Tabs/RewardsTab";

// Import Modals
import TaskModal from "../components/Modals/TaskModal";
import RewardModal from "../components/Modals/RewardModal";
import ShopModal from "../components/Modals/ShopModal";

export default function Home() {
  const routineState = useRoutineState();
  const { 
    state, 
    isLoaded, 
    toastMsg, 
    clearToast, 
    saveTask, 
    saveReward, 
    saveShopItem, 
    getLvl, 
    getLvlIndex 
  } = routineState;
  
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [isShopModalOpen, setIsShopModalOpen] = useState(false);

  // loading state to prevent hydration mismatches
  if (!isLoaded) {
    return (
      <div id="app" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ color: "var(--ac2)", fontSize: "14px" }}>Carregando rotina...</div>
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case "home":
        return <HomeTab routineState={routineState} onOpenTaskModal={() => setIsTaskModalOpen(true)} />;
      case "tasks":
        return <TasksTab routineState={routineState} onOpenTaskModal={() => setIsTaskModalOpen(true)} />;
      case "cal":
        return <CalendarTab routineState={routineState} />;
      case "habits":
        return <HabitsTab routineState={routineState} />;
      case "focus":
        return <FocusTab routineState={routineState} />;
      case "shop":
        return <ShopTab routineState={routineState} onOpenShopModal={() => setIsShopModalOpen(true)} />;
      case "history":
        return <HistoryTab routineState={routineState} />;
      case "rewards":
        return <RewardsTab routineState={routineState} onOpenRewardModal={() => setIsRewardModalOpen(true)} />;
      default:
        return <HomeTab routineState={routineState} onOpenTaskModal={() => setIsTaskModalOpen(true)} />;
    }
  };

  return (
    <div id="app">
      {/* Header */}
      <Header
        xp={state.xp}
        badges={state.badges}
        getLvl={getLvl}
        getLvlIndex={getLvlIndex}
      />

      {/* Main Content (Active Tab) */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {renderActiveTab()}
      </main>

      {/* Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={saveTask}
        defaultSelDay={state.selDay}
      />

      <RewardModal
        isOpen={isRewardModalOpen}
        onClose={() => setIsRewardModalOpen(false)}
        onSave={saveReward}
      />

      <ShopModal
        isOpen={isShopModalOpen}
        onClose={() => setIsShopModalOpen(false)}
        onSave={saveShopItem}
      />

      {/* Toast Notification */}
      <Toast message={toastMsg} onClear={clearToast} />
    </div>
  );
}

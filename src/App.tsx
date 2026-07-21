import React, { useState, useCallback, useEffect } from 'react';
import { AppTab, Reminder, LifeDomainId } from './types';
import { useTasks } from './hooks/useTasks';
import { useAI } from './hooks/useAI';
import { useReminders } from './hooks/useReminders';
import { useGoals } from './hooks/useGoals';
import { useHabits } from './hooks/useHabits';
import { useSettings } from './hooks/useSettings';
import { useDesires } from './hooks/useDesires';
import { requestNotificationPermission, setupMorningNotification } from './utils/notifications';
import NewRecordingScreen from './components/NewRecordingScreen';
import AuthScreen from './components/AuthScreen';
import JarvisScreen from './components/JarvisScreen';
import OnboardingScreen from './components/OnboardingScreen';

import { themeVars, ACCENT } from './vt/theme';
import { Screen } from './vt/ui';
import Nav from './vt/Nav';
import Search from './vt/Search';
import Home from './vt/Home';
import Habits from './vt/Habits';
import CalendarView from './vt/CalendarView';
import Goals from './vt/Goals';
import Chat from './vt/Chat';
import Profile from './vt/Profile';

export default function App() {
  const [tab, setTab] = useState<AppTab>('home');
  const [showNewRecording, setShowNewRecording] = useState(false);
  const [showJarvis, setShowJarvis] = useState(false);
  const [jarvisInitialQ, setJarvisInitialQ] = useState<string | undefined>();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [user, setUser] = useState<{ email: string } | null>(() => {
    const saved = localStorage.getItem('vt_user');
    return saved ? JSON.parse(saved) : null;
  });

  const {
    settings, updateSettings,
    addCategory, removeCategory,
    addDomain, removeDomain,
    addShortcut, removeShortcut,
  } = useSettings();

  const handleAuth = async (email: string) => {
    const u = { email };
    localStorage.setItem('vt_user', JSON.stringify(u));
    setUser(u);
    if (!localStorage.getItem('vt_onboarding_done')) setShowOnboarding(true);
  };

  useEffect(() => {
    if (user && !localStorage.getItem('vt_onboarding_done')) setShowOnboarding(true);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('vt_user');
    setUser(null);
  };

  const { tasks, createTask, updateTask, deleteTask, markTaskDone, setReminder } = useTasks();

  const handleReminderFired = useCallback((taskId: string, lastNotified: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task?.reminder) updateTask({ id: taskId, reminder: { ...task.reminder, lastNotified } });
  }, [tasks, updateTask]);

  useReminders({ tasks, onUpdateTask: handleReminderFired });

  useEffect(() => {
    if (!settings.morningCheckInEnabled) return;
    requestNotificationPermission();
    return setupMorningNotification(settings.morningCheckInEnabled, settings.morningCheckInTime, tasks);
  }, [settings.morningCheckInEnabled, settings.morningCheckInTime, tasks]);

  const { habits, logs: habitLogs, reflections, addHabit, deleteHabit, toggleToday, isDoneToday, streak, addReflection, todayReflection } = useHabits();
  const { desires, addDesire, deleteDesire } = useDesires();

  const { goals, generatingFor, createGoal, updateGoal, deleteGoal, toggleMilestone, generateMilestones } = useGoals({ onCreateTask: createTask });

  const aiHandlers = {
    createTask,
    updateTask: (input: Parameters<typeof updateTask>[0]) => updateTask(input),
    deleteTask,
    markTaskDone,
    setReminder: (taskId: string, reminder: { date: string; time: string; recurrence: string }) =>
      setReminder(taskId, { ...reminder, recurrence: reminder.recurrence as Reminder['recurrence'] }),
    tasks,
    aiLanguage: settings.aiLanguage,
    aiStyle: settings.aiStyle,
  };
  const { messages, isLoading, sendMessage, clearChat } = useAI(aiHandlers);

  const accentColor = ACCENT;
  const doneTodayCount = habits.filter(h => isDoneToday(h.id)).length;

  const toggleTask = (id: string, done: boolean) => {
    if (done) markTaskDone(id);
    else updateTask({ id, status: 'todo' });
  };

  if (!user) {
    return (
      <div style={{ ...themeVars(settings.themeMode), height: '100%', display: 'flex', flexDirection: 'column',
        background: 'var(--bg)', color: 'var(--tx)' }} className="vt-root">
        <AuthScreen onAuth={handleAuth} />
      </div>
    );
  }

  if (showOnboarding) {
    return (
      <OnboardingScreen accentColor={accentColor} onDone={() => { localStorage.setItem('vt_onboarding_done', '1'); setShowOnboarding(false); }} />
    );
  }

  const openNewRecording = () => setShowNewRecording(true);

  return (
    <div
      className="vt-root"
      style={{
        ...themeVars(settings.themeMode), position: 'relative', height: '100%', display: 'flex', flexDirection: 'column',
        background: 'var(--bg)', color: 'var(--tx)', direction: 'rtl', fontFamily: "'Heebo', system-ui, sans-serif",
        overflow: 'hidden', transition: 'background .5s,color .5s',
      }}
    >
      {showNewRecording ? (
        <NewRecordingScreen
          key="new-recording"
          onBack={() => setShowNewRecording(false)}
          onSmartSave={(payload) => {
            if (payload.kind === 'goal') {
              createGoal(payload.title, payload.domainId as LifeDomainId, payload.description, payload.deadline);
              setShowNewRecording(false);
              setTab('goals');
            } else {
              createTask(payload.data);
              setShowNewRecording(false);
            }
          }}
          onAskJarvis={(q) => { setShowNewRecording(false); setJarvisInitialQ(q); setShowJarvis(true); }}
          accentColor={accentColor}
          categories={settings.customCategories}
          defaultCategory={settings.defaultCategory}
          defaultReminderTime={settings.defaultReminderTime}
          savedWhatsappPhone={settings.whatsappPhone}
          autoClassify={settings.autoClassify}
          domains={settings.customDomains}
        />
      ) : (
        <>
          {tab === 'home' && (
            <Screen label="בית">
              <Home
                tasks={tasks} habits={habits} goals={goals} doneTodayCount={doneTodayCount} userName={settings.userName}
                onOpenChat={() => setTab('chat')} onOpenSearch={() => setSearchOpen(true)}
                onNewRecording={openNewRecording} onToggleTask={toggleTask}
              />
            </Screen>
          )}
          {tab === 'habits' && (
            <Screen label="הרגלים">
              <Habits
                habits={habits} logs={habitLogs} todayReflection={todayReflection}
                isDoneToday={isDoneToday} streak={streak} onToggle={toggleToday}
                onAddHabit={addHabit} onAddReflection={addReflection}
              />
            </Screen>
          )}
          {tab === 'calendar' && (
            <Screen label="יומן" pad="64px 16px 120px">
              <CalendarView tasks={tasks} />
            </Screen>
          )}
          {tab === 'goals' && (
            <Screen label="יעדים">
              <Goals
                goals={goals} domains={settings.customDomains} generatingFor={generatingFor}
                onCreateGoal={createGoal} onToggleMilestone={toggleMilestone}
                onGenerateMilestones={generateMilestones} onDeleteGoal={deleteGoal}
              />
            </Screen>
          )}
          {tab === 'chat' && (
            <Chat messages={messages} isLoading={isLoading} onSend={(t) => sendMessage(t)} onClear={clearChat} />
          )}
          {tab === 'profile' && (
            <Screen label="פרופיל">
              <Profile
                settings={settings} tasks={tasks} habits={habits} goals={goals} logs={habitLogs} streak={streak}
                onUpdateSettings={updateSettings}
                onAddDomain={addDomain} onRemoveDomain={removeDomain}
                onAddCategory={addCategory} onRemoveCategory={removeCategory}
                onAddShortcut={addShortcut} onRemoveShortcut={removeShortcut}
                onLogout={handleLogout}
              />
            </Screen>
          )}

          <Nav active={tab} onNav={setTab} />
        </>
      )}

      {searchOpen && (
        <Search
          onClose={() => setSearchOpen(false)}
          onNavigate={setTab}
          onNewRecording={openNewRecording}
          onSendChat={(t) => sendMessage(t)}
        />
      )}

      {showJarvis && (
        <JarvisScreen
          tasks={tasks} goals={goals} habits={habits} habitLogs={habitLogs} reflections={reflections} desires={desires}
          aiLanguage={settings.aiLanguage} aiStyle={settings.aiStyle} jarvisMode={settings.jarvisMode}
          appearanceLevel={settings.appearanceLevel} voiceShortcuts={settings.voiceShortcuts}
          accentColor={accentColor} initialQuestion={jarvisInitialQ}
          onClose={() => { setShowJarvis(false); setJarvisInitialQ(undefined); }}
          onMarkTaskDone={markTaskDone}
          onCreateTask={(input) => {
            createTask({
              title: input.title,
              priority: (input.priority as any) || 'medium',
              ...(input.date ? { reminder: { date: input.date, time: input.time || '09:00', recurrence: 'none' } } : {}),
            });
          }}
          onUpdateTask={(id, patch) => updateTask({ id, ...(patch as any) })}
          onDeleteTask={deleteTask}
          onAddHabit={addHabit}
          onToggleHabit={toggleToday}
          onDeleteHabit={deleteHabit}
          onCreateGoal={createGoal}
          onDeleteGoal={deleteGoal}
          onUpdateGoalWhy={(id, why) => updateGoal(id, { why })}
          onAddReflection={addReflection}
          onAddDesire={addDesire}
          onNavigate={(t) => { setTab(t as AppTab); setShowJarvis(false); }}
        />
      )}
    </div>
  );
}

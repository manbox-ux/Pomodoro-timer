import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TimerMode, TimerSettings, Task, DailyStats } from './types';
import { TimerDisplay } from './components/TimerDisplay';
import { TodoList } from './components/TodoList';
import { SettingsPanel } from './components/SettingsPanel';
import { StatsDashboard } from './components/StatsDashboard';
import { sounds } from './utils/audio';
import { Flame, Star, Trophy, Moon, Sun, MonitorDot } from 'lucide-react';

export default function App() {
  //---------------------------------------------------------
  // 1. Initial State Loading from LocalStorage
  //---------------------------------------------------------
  
  // Custom timer settings
  const [settings, setSettings] = useState<TimerSettings>(() => {
    const saved = localStorage.getItem('pomodoro_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
    return {
      workMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      longBreakInterval: 4,
      autoStartBreak: false,
      autoStartWork: false,
    };
  });

  // Task list
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('pomodoro_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse tasks", e);
      }
    }
    return [
      { id: '1', title: '🚀 熟悉這款番茄鐘介面與設定', completed: false, completedPomodoros: 0, createdAt: Uint32Array ? Date.now() : 0 },
      { id: '2', title: '✍️ 設定今日想專注的第一個目標', completed: false, completedPomodoros: 0, createdAt: Uint32Array ? Date.now() - 1000 : 0 },
    ];
  });

  // Active bounded task (where the countdown is running on)
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => {
    return localStorage.getItem('pomodoro_active_task_id');
  });

  // Daily statistics database
  const [dailyStatsList, setDailyStatsList] = useState<DailyStats[]>(() => {
    const saved = localStorage.getItem('pomodoro_daily_stats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse daily stats", e);
      }
    }
    return [];
  });

  // Date format utility (YYYY-MM-DD) in local timezone
  const getTodayDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getTodayDateString();

  // Find today's specific count or default 0
  const getTodayCompletedCount = useCallback(() => {
    const todayRecord = dailyStatsList.find(record => record.date === todayStr);
    return todayRecord ? todayRecord.count : 0;
  }, [dailyStatsList, todayStr]);

  // General state variables
  const [mode, setMode] = useState<TimerMode>('work');
  const [cycleCount, setCycleCount] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Set the countdown time. Initially calculated based on work session in settings
  const [timeLeft, setTimeLeft] = useState<number>(settings.workMinutes * 60);
  const [totalDuration, setTotalDuration] = useState<number>(settings.workMinutes * 60);

  // Dark/Light Theme State (Pre-checks system settings index, defaults to eye safe UI)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('pomodoro_dark_theme');
      if (savedTheme !== null) {
        return savedTheme === 'true';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  //---------------------------------------------------------
  // 2. Synchronizing States to LocalStorage
  //---------------------------------------------------------
  useEffect(() => {
    localStorage.setItem('pomodoro_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pomodoro_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (activeTaskId) {
      localStorage.setItem('pomodoro_active_task_id', activeTaskId);
    } else {
      localStorage.removeItem('pomodoro_active_task_id');
    }
  }, [activeTaskId]);

  useEffect(() => {
    localStorage.setItem('pomodoro_daily_stats', JSON.stringify(dailyStatsList));
  }, [dailyStatsList]);

  // Apply visual theme to html document class node
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('pomodoro_dark_theme', String(darkMode));
  }, [darkMode]);

  // Update timeLeft when durations change AND current session is paused or initial
  useEffect(() => {
    if (!isRunning) {
      let targetSeconds = settings.workMinutes * 60;
      if (mode === 'shortBreak') targetSeconds = settings.shortBreakMinutes * 60;
      if (mode === 'longBreak') targetSeconds = settings.longBreakMinutes * 60;

      setTimeLeft(targetSeconds);
      setTotalDuration(targetSeconds);
    }
  }, [settings, mode, isRunning]);

  // Synchronize browser tab/title to match active count!
  useEffect(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    
    let modeLabel = '专注工作 🎯';
    if (mode === 'shortBreak') modeLabel = '短暫休息 ☕';
    if (mode === 'longBreak') modeLabel = '長期休息 🌴';

    document.title = `${isRunning ? '▶' : '⏸'} [${timeFormatted}] ${modeLabel} - 番茄鐘`;
  }, [timeLeft, mode, isRunning]);

  //---------------------------------------------------------
  // 3. Core Interval State Ticker Logic
  //---------------------------------------------------------
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    if (isRunning) {
      intervalId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0; // Trigger completion handling in separate side-effect safely
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isRunning]);

  // Completion Side-Effect monitoring countdown hitting 0
  const handleTimerComplete = useCallback(() => {
    setIsRunning(false);
    sounds.playBell();

    if (mode === 'work') {
      // 1. Records completed pomodoros globally and triggers animations
      setDailyStatsList((prevList) => {
        const todayStrLocal = getTodayDateString();
        const existingToday = prevList.find(record => record.date === todayStrLocal);

        if (existingToday) {
          return prevList.map((record) =>
            record.date === todayStrLocal
              ? {
                  ...record,
                  count: record.count + 1,
                  completedTasks: activeTaskId
                    ? [
                        ...record.completedTasks,
                        {
                          taskId: activeTaskId,
                          taskTitle: tasks.find(t => t.id === activeTaskId)?.title || '',
                          completedAt: Date.now(),
                        },
                      ]
                    : record.completedTasks,
                }
              : record
          );
        } else {
          return [
            ...prevList,
            {
              date: todayStrLocal,
              count: 1,
              completedTasks: activeTaskId
                ? [
                    {
                      taskId: activeTaskId,
                      taskTitle: tasks.find(t => t.id === activeTaskId)?.title || '',
                      completedAt: Date.now(),
                    },
                  ]
                : [],
            },
          ];
        }
      });

      // 2. Increment completed count on active bounded task (if exists)
      if (activeTaskId) {
        setTasks((prevTasks) =>
          prevTasks.map((t) =>
            t.id === activeTaskId ? { ...t, completedPomodoros: t.completedPomodoros + 1 } : t
          )
        );
      }

      // 3. Increment cycle logs to determine next break pattern
      const nextCycleCount = cycleCount + 1;
      setCycleCount(nextCycleCount);

      // 4. Decide if shortBreak or longBreak
      const isLongBreakTime = nextCycleCount % settings.longBreakInterval === 0;
      const nextMode = isLongBreakTime ? 'longBreak' : 'shortBreak';
      
      setMode(nextMode);
      const nextSeconds = (isLongBreakTime ? settings.longBreakMinutes : settings.shortBreakMinutes) * 60;
      setTimeLeft(nextSeconds);
      setTotalDuration(nextSeconds);

      // Auto start break if specified in settings
      if (settings.autoStartBreak) {
        setTimeout(() => setIsRunning(true), 1500); // 1.5s delay for pleasant bell sound dissipation
      }

    } else {
      // Completed break mode - revert to work mode
      setMode('work');
      const nextSeconds = settings.workMinutes * 60;
      setTimeLeft(nextSeconds);
      setTotalDuration(nextSeconds);

      // Auto start work if specified in settings
      if (settings.autoStartWork) {
        setTimeout(() => setIsRunning(true), 1500);
      }
    }
  }, [mode, activeTaskId, tasks, cycleCount, settings]);

  // Track state to trigger handleTimerComplete exactly when hitting 0
  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      handleTimerComplete();
    }
  }, [timeLeft, isRunning, handleTimerComplete]);

  //---------------------------------------------------------
  // 4. Interface Callbacks
  //---------------------------------------------------------
  
  const handleToggleStart = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    let mins = settings.workMinutes;
    if (mode === 'shortBreak') mins = settings.shortBreakMinutes;
    if (mode === 'longBreak') mins = settings.longBreakMinutes;

    setTimeLeft(mins * 60);
    setTotalDuration(mins * 60);
  };

  const handleSkip = () => {
    setIsRunning(false);
    sounds.playChirp();
    
    if (mode === 'work') {
      // Skip work directly enters break
      const isLongBreakTime = (cycleCount + 1) % settings.longBreakInterval === 0;
      const nextMode = isLongBreakTime ? 'longBreak' : 'shortBreak';
      setMode(nextMode);
      
      const nextSecs = (isLongBreakTime ? settings.longBreakMinutes : settings.shortBreakMinutes) * 60;
      setTimeLeft(nextSecs);
      setTotalDuration(nextSecs);
    } else {
      // Skip break goes back to work
      setMode('work');
      const nextSecs = settings.workMinutes * 60;
      setTimeLeft(nextSecs);
      setTotalDuration(nextSecs);
    }
  };

  // Task interaction routines
  const handleAddTask = (title: string) => {
    const newTask: Task = {
      id: String(Date.now() + Math.random()),
      title,
      completed: false,
      completedPomodoros: 0,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    // If completed task was active focus, release binding
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  };

  const handleSelectActiveTask = (id: string | null) => {
    setActiveTaskId(id);
  };

  // Adjust historical counts manually from dashboard
  const handleManualAdjustCount = (delta: number) => {
    setDailyStatsList((prevList) => {
      const todayStrLocal = getTodayDateString();
      const existingToday = prevList.find((record) => record.date === todayStrLocal);

      if (existingToday) {
        return prevList.map((record) =>
          record.date === todayStrLocal
            ? { ...record, count: Math.max(0, record.count + delta) }
            : record
        );
      } else {
        if (delta < 0) return prevList;
        return [
          ...prevList,
          {
            date: todayStrLocal,
            count: delta,
            completedTasks: [],
          },
        ];
      }
    });

    // Mirror on the bounded task for visual fidelity if applicable
    if (activeTaskId && delta > 0) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === activeTaskId ? { ...t, completedPomodoros: t.completedPomodoros + delta } : t
        )
      );
    } else if (activeTaskId && delta < 0) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === activeTaskId ? { ...t, completedPomodoros: Math.max(0, t.completedPomodoros + delta) } : t
        )
      );
    }
  };

  // Clear system settings back to empty state
  const handleClearHistory = () => {
    setTasks([]);
    setActiveTaskId(null);
    setDailyStatsList([]);
    localStorage.removeItem('pomodoro_tasks');
    localStorage.removeItem('pomodoro_active_task_id');
    localStorage.removeItem('pomodoro_daily_stats');
  };

  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;
  const completedTodayCount = getTodayCompletedCount();

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-black transition-colors duration-300">
      
      {/* Decorative Blur Background effects */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-rose-450/5 dark:bg-rose-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-emerald-450/5 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Main Container Wrapper */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Navigation / Header Brand */}
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-100 dark:border-neutral-900">
          <div className="flex items-center space-x-3">
            <span className="text-3xl filter drop-shadow">🍅</span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-neutral-800 dark:text-white uppercase flex items-center gap-1.5">
                優雅番茄鐘 <span className="text-xs bg-rose-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider scale-90">STUDIO PRO</span>
              </h1>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 font-medium">基於極簡主義的心流專注美學應用</p>
            </div>
          </div>

          {/* Theme Toggles & Quick Info */}
          <div className="flex items-center space-x-3.5">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm text-xs font-semibold text-neutral-600 dark:text-neutral-300">
              <Trophy className="w-4.5 h-4.5 text-amber-500" />
              <span>今日完成番茄數：<strong className="text-rose-500 dark:text-rose-400 font-bold font-mono text-sm">{completedTodayCount}</strong> 個</span>
            </div>

            <button
              onClick={() => {
                sounds.playClick();
                setDarkMode(!darkMode);
              }}
              className="p-2.5 rounded-2xl bg-white hover:bg-neutral-55 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-150 dark:border-neutral-800 shadow-sm transition-all active:scale-95"
              id="btn-toggle-theme"
              title={darkMode ? '切換為淺色模式' : '切換為深色（護眼）模式'}
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            </button>
          </div>
        </header>

        {/* Primary Dashboard layout: Grid split tailored to desktop spacing and mobile stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Focus Countdown Timer (lg: col-span-5) */}
          <section className="lg:col-span-5 space-y-6">
            <TimerDisplay
              mode={mode}
              timeLeft={timeLeft}
              totalDuration={totalDuration}
              isRunning={isRunning}
              activeTask={activeTask}
              onToggleStart={handleToggleStart}
              onReset={handleReset}
              onSkip={handleSkip}
            />

            <SettingsPanel
              settings={settings}
              onUpdateSettings={setSettings}
            />
          </section>

          {/* RIGHT COLUMN: Tasks list & Dynamic visual counters (lg: col-span-7) */}
          <section className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
            
            <div className="md:col-span-1 lg:col-span-1">
              <TodoList
                tasks={tasks}
                activeTaskId={activeTaskId}
                onAddTask={handleAddTask}
                onToggleComplete={handleToggleComplete}
                onDeleteTask={handleDeleteTask}
                onSelectActiveTask={handleSelectActiveTask}
              />
            </div>

            <div className="md:col-span-1 lg:col-span-1">
              <StatsDashboard
                completedTodayCount={completedTodayCount}
                dailyStatsList={dailyStatsList}
                onManualAdjustCount={handleManualAdjustCount}
                onClearHistory={handleClearHistory}
              />
            </div>

          </section>

        </div>

        {/* Footer info about heartbeats & credentials (Anti-Tech-Larping, clean literal info) */}
        <footer className="mt-12 pt-6 border-t border-neutral-100 dark:border-neutral-900 text-center text-xs text-neutral-400 dark:text-neutral-500 leading-normal">
          <div className="max-w-md mx-auto">
            <p>🍅 番茄工作法 (Pomodoro Technique) 是由 Francesco Cirillo 創立的知名時間管理策略。</p>
            <p className="mt-1">由 React, Tailwind CSS 及 Web Audio API 驅動 · 數據離線儲存安全無虞</p>
          </div>
        </footer>

      </div>
    </div>
  );
}

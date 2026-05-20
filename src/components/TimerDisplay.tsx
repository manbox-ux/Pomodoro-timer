import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Flame, Coffee, Compass } from 'lucide-react';
import { TimerMode, TimerSettings, Task } from '../types';
import { sounds } from '../utils/audio';

interface TimerDisplayProps {
  mode: TimerMode;
  timeLeft: number;
  totalDuration: number;
  isRunning: boolean;
  activeTask: Task | null;
  onToggleStart: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  mode,
  timeLeft,
  totalDuration,
  isRunning,
  activeTask,
  onToggleStart,
  onReset,
  onSkip,
}) => {
  const previousTimeRef = useRef(timeLeft);

  // Play a soft tick sound every second when running (optional immersive effect, let's keep it clean or trigger occasional feedback)
  useEffect(() => {
    if (isRunning && timeLeft !== previousTimeRef.current) {
      // Avoid sound overload, only play subtle feedback if needed or rely on completion bells
      previousTimeRef.current = timeLeft;
    }
  }, [timeLeft, isRunning]);

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Circular progress calculation
  const percentage = totalDuration > 0 ? (timeLeft / totalDuration) * 100 : 100;
  const strokeDashoffset = 502 - (502 * percentage) / 100; // SVG circle perimeter with radius 80 (2 * pi * 80 ~= 502)

  // Deciding dynamic color schemes based on mode
  const getModeStyles = () => {
    switch (mode) {
      case 'work':
        return {
          bg: 'bg-rose-50/50 dark:bg-rose-950/20',
          border: 'border-rose-100 dark:border-rose-900/30',
          text: 'text-rose-600 dark:text-rose-400',
          ringColor: 'stroke-rose-500',
          bgRingColor: 'stroke-rose-100 dark:stroke-rose-950',
          buttonBg: 'bg-rose-500 hover:bg-rose-600 shadow-rose-200 dark:shadow-rose-950/40',
          buttonText: 'text-white',
          label: '工作專注',
          icon: <Flame className="w-5 h-5 animate-pulse" />,
        };
      case 'shortBreak':
        return {
          bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
          border: 'border-emerald-100 dark:border-emerald-900/30',
          text: 'text-emerald-600 dark:text-emerald-400',
          ringColor: 'stroke-emerald-500',
          bgRingColor: 'stroke-emerald-100 dark:stroke-emerald-950',
          buttonBg: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200 dark:shadow-emerald-950/40',
          buttonText: 'text-white',
          label: '短暫休息',
          icon: <Coffee className="w-5 h-5 animate-bounce" />,
        };
      case 'longBreak':
        return {
          bg: 'bg-sky-50/50 dark:bg-sky-950/20',
          border: 'border-sky-100 dark:border-sky-900/30',
          text: 'text-sky-600 dark:text-sky-400',
          ringColor: 'stroke-sky-500',
          bgRingColor: 'stroke-sky-100 dark:stroke-sky-950',
          buttonBg: 'bg-sky-500 hover:bg-sky-600 shadow-sky-200 dark:shadow-sky-950/40',
          buttonText: 'text-white',
          label: '長期休息',
          icon: <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />,
        };
    }
  };

  const style = getModeStyles();

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-md">
      {/* Mode Badges */}
      <div className="flex space-x-2 mb-6">
        <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-colors duration-300 ${style.bg} ${style.text}`}>
          {style.icon}
          {style.label}
        </span>
      </div>

      {/* Target Task Banner */}
      <div className="w-full text-center max-w-sm mb-6 min-h-[3.5rem] flex items-center justify-center">
        {activeTask ? (
          <div className="bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 rounded-xl px-4 py-2.5 w-full">
            <p className="text-xs text-neutral-400 font-medium">當前正在專注於</p>
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate">
              📌 {activeTask.title}
            </p>
            <p className="text-[10px] text-neutral-400 mt-0.5">
              此任務已完成 {activeTask.completedPomodoros} 個番茄
            </p>
          </div>
        ) : (
          <div className="text-xs text-neutral-400 dark:text-neutral-500 italic max-w-xs leading-relaxed">
            💡 點擊下方待辦事項的旁「專注」按鈕，將番茄鐘與該任務進行綁定！
          </div>
        )}
      </div>

      {/* Timer SVG Ring Representation */}
      <div className="relative w-72 h-72 flex items-center justify-center select-none">
        <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 200 200">
          {/* Background Ring */}
          <circle
            cx="100"
            cy="100"
            r="80"
            className={`${style.bgRingColor} transition-colors duration-500`}
            strokeWidth="8"
            fill="transparent"
          />
          {/* Animated Active Ring with Clean Transitions */}
          <circle
            cx="100"
            cy="100"
            r="80"
            className={`${style.ringColor} transition-all duration-1000 ease-linear`}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray="502"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Floating Timer Content inside the circle */}
        <div className="absolute flex flex-col items-center">
          <span className="text-5xl font-mono font-bold tracking-tight text-neutral-800 dark:text-neutral-100 tabular-nums">
            {formatTime(timeLeft)}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mt-1.5 font-semibold">
            {isRunning ? '倒數計時中' : '已暫停'}
          </span>
        </div>
      </div>

      {/* Primary Interaction Buttons */}
      <div className="flex items-center space-x-4 mt-8">
        {/* Reset Action */}
        <button
          onClick={() => {
            sounds.playClick();
            onReset();
          }}
          className="p-3 bg-neutral-50 hover:bg-neutral-100 active:scale-95 text-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 dark:text-neutral-350 border border-neutral-100 dark:border-neutral-700 rounded-full transition-all duration-200"
          title="重設時間"
          id="btn-timer-reset"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* Start / Pause Timer */}
        <button
          onClick={() => {
            sounds.playClick();
            onToggleStart();
          }}
          className={`flex items-center justify-center p-5 rounded-full shadow-lg ${style.buttonBg} ${style.buttonText} hover:scale-105 active:scale-95 transform transition-all duration-200`}
          title={isRunning ? '暫停' : '開始'}
          id="btn-timer-toggle"
        >
          {isRunning ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current translate-x-0.5" />
          )}
        </button>

        {/* Next Stage Skip Action */}
        <button
          onClick={() => {
            sounds.playClick();
            onSkip();
          }}
          className="p-3 bg-neutral-50 hover:bg-neutral-100 active:scale-95 text-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 dark:text-neutral-350 border border-neutral-100 dark:border-neutral-700 rounded-full transition-all duration-200"
          title="跳過當前階段"
          id="btn-timer-skip"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

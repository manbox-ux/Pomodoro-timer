import React from 'react';
import { Settings, RefreshCw, Check, Sparkles } from 'lucide-react';
import { TimerSettings } from '../types';
import { sounds } from '../utils/audio';

interface SettingsPanelProps {
  settings: TimerSettings;
  onUpdateSettings: (settings: TimerSettings) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdateSettings,
}) => {
  // Common preset patterns for rapid configuration
  const presets = [
    { name: '經典番茄鐘 🍅', label: '25 / 5 分鐘', work: 25, short: 5, long: 15, interval: 4 },
    { name: '高度專注 🧠', label: '50 / 10 分鐘', work: 50, short: 10, long: 20, interval: 3 },
    { name: '高效衝刺 ⚡', label: '15 / 3 分鐘', work: 15, short: 3, long: 10, interval: 4 },
  ];

  const handleInputChange = (key: keyof TimerSettings, value: number | boolean) => {
    onUpdateSettings({
      ...settings,
      [key]: value,
    });
  };

  const applyPreset = (work: number, short: number, long: number, interval: number) => {
    sounds.playClick();
    onUpdateSettings({
      ...settings,
      workMinutes: work,
      shortBreakMinutes: short,
      longBreakMinutes: long,
      longBreakInterval: interval,
    });
  };

  return (
    <div className="flex flex-col bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 p-6 shadow-md">
      {/* Title */}
      <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2 mb-1">
        ⚙️ 個性化番茄時鐘設定
      </h2>
      <p className="text-xs text-neutral-400 mb-5">
        微調你的專注與放鬆時間長度，完美契合你的心流節奏
      </p>

      {/* Mode Presets Quick Toggles */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-3 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> 快速套用範本模式
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {presets.map((p) => {
            const isMatch =
              settings.workMinutes === p.work &&
              settings.shortBreakMinutes === p.short &&
              settings.longBreakMinutes === p.long &&
              settings.longBreakInterval === p.interval;

            return (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p.work, p.short, p.long, p.interval)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-300 ${
                  isMatch
                    ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-450 ring-1 ring-rose-300/20'
                    : 'bg-neutral-50/50 hover:bg-neutral-50 border-neutral-100/60 dark:bg-neutral-800/20 dark:border-neutral-850 dark:hover:bg-neutral-800/50 text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <span className="text-xs font-bold">{p.name}</span>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Fine Tuning sliders */}
      <div className="space-y-4">
        {/* Work minutes slider */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
              🔴 專注工作長度
            </span>
            <span className="text-sm font-mono font-bold text-rose-500">{settings.workMinutes} 分鐘</span>
          </div>
          <input
            type="range"
            min="1"
            max="120"
            value={settings.workMinutes}
            onChange={(e) => handleInputChange('workMinutes', parseInt(e.target.value) || 25)}
            className="w-full h-1.5 bg-neutral-105 rounded-lg appearance-none cursor-pointer accent-rose-500 dark:bg-neutral-800"
          />
        </div>

        {/* Short break minutes slider */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
              🟢 短暫休息長度
            </span>
            <span className="text-sm font-mono font-bold text-emerald-500">{settings.shortBreakMinutes} 分鐘</span>
          </div>
          <input
            type="range"
            min="1"
            max="60"
            value={settings.shortBreakMinutes}
            onChange={(e) => handleInputChange('shortBreakMinutes', parseInt(e.target.value) || 5)}
            className="w-full h-1.5 bg-neutral-105 rounded-lg appearance-none cursor-pointer accent-emerald-500 dark:bg-neutral-800"
          />
        </div>

        {/* Long break minutes slider */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
              🔵 長期休息長度
            </span>
            <span className="text-sm font-mono font-bold text-sky-500">{settings.longBreakMinutes} 分鐘</span>
          </div>
          <input
            type="range"
            min="1"
            max="90"
            value={settings.longBreakMinutes}
            onChange={(e) => handleInputChange('longBreakMinutes', parseInt(e.target.value) || 15)}
            className="w-full h-1.5 bg-neutral-105 rounded-lg appearance-none cursor-pointer accent-sky-500 dark:bg-neutral-800"
          />
        </div>

        {/* Long Break Interval */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
              🔄 長期休息循環間隔
            </span>
            <span className="text-sm font-mono font-bold text-sky-600 dark:text-sky-400">
              每 {settings.longBreakInterval} 個番茄
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="12"
            value={settings.longBreakInterval}
            onChange={(e) => handleInputChange('longBreakInterval', parseInt(e.target.value) || 4)}
            className="w-full h-1.5 bg-neutral-105 rounded-lg appearance-none cursor-pointer accent-sky-600 dark:bg-neutral-800"
          />
        </div>
      </div>

      {/* Auto Toggles */}
      <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
        <label className="flex items-center space-x-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.autoStartBreak}
            onChange={(e) => handleInputChange('autoStartBreak', e.target.checked)}
            className="w-4.5 h-4.5 border-neutral-300 rounded text-rose-500 focus:ring-rose-450 accent-rose-500"
          />
          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            自動開始休息
          </span>
        </label>

        <label className="flex items-center space-x-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.autoStartWork}
            onChange={(e) => handleInputChange('autoStartWork', e.target.checked)}
            className="w-4.5 h-4.5 border-neutral-300 rounded text-rose-500 focus:ring-rose-450 accent-rose-500"
          />
          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            自動開始工作
          </span>
        </label>
      </div>

      {/* Reset System Defaults button */}
      <button
        onClick={() => {
          sounds.playClick();
          onUpdateSettings({
            workMinutes: 25,
            shortBreakMinutes: 5,
            longBreakMinutes: 15,
            longBreakInterval: 4,
            autoStartBreak: false,
            autoStartWork: false,
          });
        }}
        className="mt-5 text-center text-xs font-semibold text-neutral-400 hover:text-neutral-800 hover:underline dark:text-neutral-500 dark:hover:text-neutral-300 flex items-center justify-center gap-1.5 py-1"
        id="btn-settings-reset"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        回復預設值
      </button>
    </div>
  );
};

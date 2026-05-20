import React from 'react';
import { Flame, Star, Award, Trash2, ShieldAlert, Plus, Minus, Trophy, TrendingUp } from 'lucide-react';
import { DailyStats } from '../types';
import { sounds } from '../utils/audio';

interface StatsDashboardProps {
  completedTodayCount: number;
  dailyStatsList: DailyStats[];
  onManualAdjustCount: (delta: number) => void;
  onClearHistory: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  completedTodayCount,
  dailyStatsList,
  onManualAdjustCount,
  onClearHistory,
}) => {
  // Select a motivational message based on how many pomodoros completed today
  const getMotivationalMessage = (count: number) => {
    if (count === 0) {
      return '🎬 今天還沒有完成番茄鐘喔！準備好專注，踏出第一步吧。';
    } else if (count < 4) {
      return '🌱 很好！你已經跨出專注的步伐。持續保持熱度，慢慢進入心流狀態！';
    } else if (count < 8) {
      return '🚀 太棒了！你已經完成了四個番茄。這是不容忽視的高效生產力！';
    } else {
      return '👑 傳奇誕生！你完成了 8 個以上的番茄，今天的效率堪稱巔峰大师！';
    }
  };

  // Daily target (e.g. standard 8 pomodoros for premium focus)
  const target = 8;
  const progressPercent = Math.min((completedTodayCount / target) * 100, 100);

  // Take last 7 days stats
  const lastSevenDays = [...dailyStatsList].reverse().slice(0, 7);

  // Total completed across all history
  const totalCompletedSum = dailyStatsList.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="flex flex-col bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 p-6 shadow-md h-full">
      {/* Title */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
            📊 每日專注儀表板
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            數據自動備份於本地，輕鬆追蹤個人高效足跡
          </p>
        </div>
      </div>

      {/* Hero Stats Card */}
      <div className="bg-gradient-to-br from-rose-50 to-orange-50/60 dark:from-neutral-800/40 dark:to-neutral-850 border border-rose-100/40 dark:border-neutral-800 rounded-2xl p-5 mb-5 relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-450 uppercase tracking-wider">今日進度</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-3xl font-extrabold text-neutral-800 dark:text-neutral-100 font-mono tracking-tight" id="count-pomodoros-today">
              {completedTodayCount}
            </span>
            <span className="text-neutral-400 dark:text-neutral-500 font-medium text-sm">/ {target} 個番茄鐘</span>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1 font-semibold">
              <span>今日目標達成率 {Math.round(progressPercent)}%</span>
              <span>{completedTodayCount >= target ? '🏆 已達標！' : `還差 ${Math.max(0, target - completedTodayCount)} 個`}</span>
            </div>
            <div className="w-full h-2.5 bg-neutral-200/50 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-orange-500 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Motivational Toast Advice */}
      <div className="text-xs bg-neutral-50 dark:bg-neutral-850 px-4 py-3 rounded-xl text-neutral-600 dark:text-neutral-300 mb-6 italic border border-neutral-100 dark:border-neutral-800 leading-relaxed">
        {getMotivationalMessage(completedTodayCount)}
      </div>

      {/* Manual Count Corrector - incredibly developer-crafted */}
      <div className="bg-neutral-50/50 dark:bg-neutral-850/40 border border-neutral-105 dark:border-neutral-800 rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block">📝 手動校正今日次數</span>
            <span className="text-[10px] text-neutral-400">若在其他裝置完成或漏記，可由此修正</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                sounds.playClick();
                onManualAdjustCount(-1);
              }}
              disabled={completedTodayCount <= 0}
              className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-40 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-750 font-bold transition-all"
              title="減少 1 個番茄鐘"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono font-bold text-neutral-800 dark:text-neutral-100 px-1 min-w-[1rem] text-center">
              {completedTodayCount}
            </span>
            <button
              onClick={() => {
                sounds.playClick();
                onManualAdjustCount(1);
              }}
              className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-750 font-bold transition-all"
              title="增加 1 個番茄鐘"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Trend History Section */}
      <div className="flex-1 flex flex-col min-h-[160px]">
        <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-rose-500" /> 近期每日趨勢統計</span>
          <span className="text-[10px] lowercase text-neutral-400">總累計: {totalCompletedSum} 個</span>
        </span>

        {lastSevenDays.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-6 border-2 border-dashed border-neutral-100 rounded-2xl text-[11px] text-neutral-400 dark:text-neutral-500 italic text-center">
            暫無歷史數據紀錄。當前完成第一個番茄鐘後將自動建檔！
          </div>
        ) : (
          <div className="flex-1 flex flex-col space-y-2 max-h-[180px] overflow-y-auto pr-1">
            {lastSevenDays.map((day) => {
              const cap = Math.max(day.count, target);
              const barWidth = Math.min((day.count / cap) * 100, 100);
              const isToday = day.date === new Date().toISOString().split('T')[0];

              return (
                <div key={day.date} className="flex items-center justify-between text-xs py-1">
                  <span className={`font-mono w-20 text-left ${isToday ? 'text-rose-500 font-bold' : 'text-neutral-500 dark:text-neutral-400'}`}>
                    {isToday ? '今天' : day.date.slice(5)}
                  </span>
                  <div className="flex-1 mx-3 h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isToday ? 'bg-rose-500' : 'bg-neutral-400 dark:bg-neutral-500'}`}
                      style={{ width: `${barWidth || 2}%` }}
                    />
                  </div>
                  <span className="font-mono w-10 text-right text-neutral-700 dark:text-neutral-200 font-semibold">
                    {day.count} 個
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dangerous Wipe Trigger */}
      {dailyStatsList.length > 0 && (
        <button
          onClick={() => {
            if (confirm('⚠️ 確定要清除所有本地番茄鐘統計與任務記錄嗎？此動作將無法復原。')) {
              sounds.playClick();
              onClearHistory();
            }
          }}
          className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-left text-[10px] text-neutral-400 hover:text-red-500 hover:underline flex items-center gap-1 transition-all justify-center"
        >
          <Trash2 className="w-3 h-3" />
          清除所有本地紀錄及任務
        </button>
      )}
    </div>
  );
};

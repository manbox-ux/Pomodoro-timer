import React, { useState } from 'react';
import { Plus, Trash2, Check, Play, Circle, CheckCircle2, Bookmark, Flame } from 'lucide-react';
import { Task } from '../types';
import { sounds } from '../utils/audio';

interface TodoListProps {
  tasks: Task[];
  activeTaskId: string | null;
  onAddTask: (title: string) => void;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSelectActiveTask: (id: string | null) => void;
}

export const TodoList: React.FC<TodoListProps> = ({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleComplete,
  onDeleteTask,
  onSelectActiveTask,
}) => {
  const [newTitle, setNewTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      sounds.playClick();
      onAddTask(newTitle.trim());
      setNewTitle('');
    }
  };

  const activeTask = tasks.find(t => t.id === activeTaskId);

  return (
    <div className="flex flex-col bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 p-6 shadow-md h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
            📋 待辦公事包
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            共有 {tasks.length} 個任務 · 已完成 {tasks.filter(t => t.completed).length} 個
          </p>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="relative mb-6">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="今天想做點什麼？輸入新任務..."
          className="w-full px-4 py-3 pr-12 bg-neutral-50 border border-neutral-100 focus:border-neutral-300 dark:bg-neutral-800/40 dark:border-neutral-800 dark:focus:border-neutral-700 text-sm text-neutral-800 dark:text-neutral-200 placeholder-neutral-400 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500/10 transition-all duration-250"
          id="input-new-task"
        />
        <button
          type="submit"
          disabled={!newTitle.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:bg-neutral-100 dark:disabled:bg-neutral-800 text-white disabled:text-neutral-400 transition-all"
          id="btn-add-task"
          title="新增任務"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Task Rows container with dynamic scrolls */}
      <div className="flex-1 overflow-y-auto max-h-[350px] pr-1 space-y-2.5 scrollbar-thin scrollbar-thumb-neutral-100">
        {tasks.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 dark:text-neutral-500 text-sm flex flex-col items-center justify-center space-y-2">
            <span className="text-3xl">☕</span>
            <p className="font-medium">清單是空的，太輕鬆啦！</p>
            <p className="text-[11px] text-neutral-400">寫下一個想專注的任務，開啟高效的一天。</p>
          </div>
        ) : (
          tasks.map((task) => {
            const isActive = task.id === activeTaskId;
            return (
              <div
                key={task.id}
                className={`group flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 ${
                  isActive
                    ? 'bg-rose-50/40 border-rose-100 dark:bg-rose-950/10 dark:border-rose-900/30 ring-1 ring-rose-500/20 shadow-sm'
                    : 'bg-neutral-5/40 hover:bg-neutral-50 border-neutral-100/70 hover:border-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800/60 dark:border-neutral-800 dark:hover:border-neutral-700'
                }`}
              >
                {/* Checking & Task Name */}
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <button
                    onClick={() => {
                      sounds.playClick();
                      onToggleComplete(task.id);
                    }}
                    className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                        : 'border-neutral-300 hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-600'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 pr-2">
                    <p
                      className={`text-sm font-medium transition-colors ${
                        task.completed
                          ? 'line-through text-neutral-400 dark:text-neutral-500'
                          : 'text-neutral-700 dark:text-neutral-100'
                      }`}
                    >
                      {task.title}
                    </p>

                    {/* Meta stats display including tomato badges completed */}
                    <div className="flex items-center gap-2 mt-1">
                      {task.completedPomodoros > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-[10px] text-rose-500 dark:text-rose-400 font-medium">
                          <Flame className="w-3 h-3 fill-current" />
                          已投番茄: {task.completedPomodoros}
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex items-center text-[10px] bg-rose-500/10 text-rose-500 px-1.5 py-0.2 rounded font-semibold scale-90 origin-left">
                          倒數中
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Focus Binding and Deletion Controls */}
                <div className="flex items-center space-x-1.5">
                  {!task.completed && (
                    <button
                      onClick={() => {
                        sounds.playClick();
                        onSelectActiveTask(isActive ? null : task.id);
                      }}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all ${
                        isActive
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800/80 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                      }`}
                      title={isActive ? '解除番茄鐘綁定' : '對此任務啟動番茄鐘'}
                    >
                      <Play className={`w-3 h-3 ${isActive ? 'fill-current animate-pulse' : ''}`} />
                      <span>{isActive ? '專注中' : '專注'}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      sounds.playClick();
                      onDeleteTask(task.id);
                    }}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="刪除任務"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom quick tips */}
      {activeTask && (
        <div className="mt-4 pt-3.5 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
          <span>🎯 與番茄時間連動中</span>
          <button
            onClick={() => {
              sounds.playClick();
              onSelectActiveTask(null);
            }}
            className="text-rose-500 hover:underline font-medium"
          >
            解除綁定
          </button>
        </div>
      )}
    </div>
  );
};

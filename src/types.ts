export interface Task {
  id: string;
  title: string;
  completed: boolean;
  completedPomodoros: number;
  createdAt: number;
}

export interface TimerSettings {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number; // No. of work cycles before a long break
  autoStartBreak: boolean;
  autoStartWork: boolean;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  count: number;
  completedTasks: Array<{
    taskId: string | null;
    taskTitle: string;
    completedAt: number;
  }>;
}

export type TimerMode = 'work' | 'shortBreak' | 'longBreak';

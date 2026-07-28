export type ViewType = 'idea' | 'kanban' | 'gantt' | 'calendar' | 'volume';

export type CardStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';

export type PostItColor = 'yellow' | 'pink' | 'mint' | 'sky' | 'lavender' | 'peach' | 'cream';

export interface Label {
  id: string;
  name: string;
  color: string; // Tailwind color class or hex
}

export interface Comment {
  id: string;
  author: 'user' | 'hermes' | 'alex' | 'sarah' | 'david';
  authorName: string;
  avatar: string;
  text: string;
  timestamp: string;
  isAi?: boolean;
}

export interface Card {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  color: PostItColor;
  tiltAngle: number; // e.g. -2.5 to 2.5 degrees
  status: CardStatus;
  labels: Label[];
  // Position on Idea Canvas
  x: number;
  y: number;
  pinned?: boolean;
  // Gantt & Calendar dates
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  // Volume log metrics
  volumeUnits: number; // Work volume units (e.g., points, hours, items)
  volumeLoggedDates?: Record<string, number>; // YYYY-MM-DD -> units logged on that day
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  icon: string; // Lucide icon name or emoji
  badgeColor: string; // hex or tailwind badge class
  description?: string;
}

export const COLOR_MAP: Record<PostItColor, { bg: string; border: string; text: string; headerBg: string; shadow: string }> = {
  yellow: {
    bg: 'bg-amber-100/90 hover:bg-amber-100',
    border: 'border-amber-200/80',
    text: 'text-amber-950',
    headerBg: 'bg-amber-200/60',
    shadow: 'shadow-amber-900/5',
  },
  pink: {
    bg: 'bg-rose-100/90 hover:bg-rose-100',
    border: 'border-rose-200/80',
    text: 'text-rose-950',
    headerBg: 'bg-rose-200/60',
    shadow: 'shadow-rose-900/5',
  },
  mint: {
    bg: 'bg-emerald-100/90 hover:bg-emerald-100',
    border: 'border-emerald-200/80',
    text: 'text-emerald-950',
    headerBg: 'bg-emerald-200/60',
    shadow: 'shadow-emerald-900/5',
  },
  sky: {
    bg: 'bg-sky-100/90 hover:bg-sky-100',
    border: 'border-sky-200/80',
    text: 'text-sky-950',
    headerBg: 'bg-sky-200/60',
    shadow: 'shadow-sky-900/5',
  },
  lavender: {
    bg: 'bg-purple-100/90 hover:bg-purple-100',
    border: 'border-purple-200/80',
    text: 'text-purple-950',
    headerBg: 'bg-purple-200/60',
    shadow: 'shadow-purple-900/5',
  },
  peach: {
    bg: 'bg-orange-100/90 hover:bg-orange-100',
    border: 'border-orange-200/80',
    text: 'text-orange-950',
    headerBg: 'bg-orange-200/60',
    shadow: 'shadow-orange-900/5',
  },
  cream: {
    bg: 'bg-stone-100/90 hover:bg-stone-100',
    border: 'border-stone-200/80',
    text: 'text-stone-900',
    headerBg: 'bg-stone-200/60',
    shadow: 'shadow-stone-900/5',
  },
};

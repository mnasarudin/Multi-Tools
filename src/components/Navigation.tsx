import React, { useState, useRef, useEffect } from 'react';
import { ViewType, Workspace } from '../types';
import {
  Lightbulb,
  Kanban,
  GanttChart,
  CalendarDays,
  BarChart3,
  Plus,
  Sparkles,
  Layers,
  ChevronDown,
  Check,
} from 'lucide-react';

interface NavigationProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onOpenWorkspaceModal: () => void;
  onQuickAddCard: () => void;
  cardCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentView,
  onSelectView,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onOpenWorkspaceModal,
  onQuickAddCard,
  cardCount,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const views: { id: ViewType; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'idea', label: 'Idea Canvas', icon: <Lightbulb className="w-4 h-4 text-amber-500" />, desc: 'Post-it brainstorming grid' },
    { id: 'kanban', label: 'Kanban', icon: <Kanban className="w-4 h-4 text-blue-500" />, desc: 'Status column workflow' },
    { id: 'gantt', label: 'Gantt Chart', icon: <GanttChart className="w-4 h-4 text-indigo-500" />, desc: 'Scheduled timeline bars' },
    { id: 'calendar', label: 'Desk Planner', icon: <CalendarDays className="w-4 h-4 text-emerald-500" />, desc: 'Daily & monthly calendar' },
    { id: 'volume', label: 'Volume Log', icon: <BarChart3 className="w-4 h-4 text-purple-500" />, desc: 'Output velocity & metrics' },
  ];

  const activeViewObj = views.find((v) => v.id === currentView) || views[0];

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="fixed top-4 left-4 right-4 z-40 pointer-events-none flex flex-wrap items-center justify-between gap-3">
      {/* Left: Workspaces Tabs / Badges (Clean Minimalism Rounded Pills) */}
      <div className="pointer-events-auto flex items-center gap-1.5 p-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-full shadow-xs">
        <div className="pl-3 pr-2 py-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-r border-slate-200 dark:border-slate-800">
          <Layers className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">Workspace:</span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto max-w-[280px] sm:max-w-md no-scrollbar px-1">
          {workspaces.map((ws) => {
            const isActive = ws.id === activeWorkspaceId;
            return (
              <button
                key={ws.id}
                onClick={() => onSelectWorkspace(ws.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60'
                }`}
              >
                <span>{ws.name}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onOpenWorkspaceModal}
          title="Manage Workspaces"
          className="p-1.5 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mr-0.5"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Center: View Switcher Droplist (Clean Minimalist Dropdown) */}
      <div ref={dropdownRef} className="pointer-events-auto relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="px-4 py-1.5 bg-white/95 dark:bg-slate-900/95 hover:bg-slate-50 dark:hover:bg-slate-800/90 text-slate-800 dark:text-slate-100 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-full shadow-xs flex items-center gap-2.5 transition-all text-xs font-semibold cursor-pointer active:scale-98"
        >
          <span className="flex items-center gap-2">
            {activeViewObj.icon}
            <span className="font-bold tracking-tight">{activeViewObj.label}</span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
              isDropdownOpen ? 'rotate-180 text-slate-800 dark:text-slate-200' : ''
            }`}
          />
        </button>

        {/* Droplist Popover Menu */}
        {isDropdownOpen && (
          <div className="absolute top-full left-0 sm:left-1/2 sm:-translate-x-1/2 mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-1">
              Select Workspace View
            </div>

            <div className="space-y-0.5">
              {views.map((v) => {
                const isSelected = v.id === currentView;
                return (
                  <button
                    key={v.id}
                    onClick={() => {
                      onSelectView(v.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                        {v.icon}
                      </span>
                      <div>
                        <div className="text-xs font-semibold">{v.label}</div>
                        <div
                          className={`text-[10px] ${
                            isSelected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          {v.desc}
                        </div>
                      </div>
                    </div>

                    {isSelected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right: Quick Actions & Hermes Agent Badge */}
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border border-slate-800 dark:border-slate-200 backdrop-blur-md rounded-full text-xs font-semibold shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Hermes Agent</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </div>

        <button
          onClick={onQuickAddCard}
          className="px-4 py-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 transition-all rounded-full text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Note</span>
          <span className="ml-1 px-2 py-0.2 rounded-full bg-slate-700 dark:bg-slate-300 text-[10px] font-extrabold text-white dark:text-slate-900">
            {cardCount}
          </span>
        </button>
      </div>
    </div>
  );
};


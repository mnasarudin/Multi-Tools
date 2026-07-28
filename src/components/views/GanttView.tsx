import React, { useState } from 'react';
import { Card, COLOR_MAP } from '../../types';
import { Calendar, ChevronLeft, ChevronRight, BarChart2, Plus } from 'lucide-react';

interface GanttViewProps {
  cards: Card[];
  onCardClick: (card: Card) => void;
  onAddCard: () => void;
}

export const GanttView: React.FC<GanttViewProps> = ({ cards, onCardClick, onAddCard }) => {
  // Setup Gantt Timeline range (e.g. July 15, 2026 to August 15, 2026 = 32 days)
  const startDate = new Date(2026, 6, 15); // July 15, 2026
  const totalDays = 32;

  const datesList: Date[] = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    datesList.push(d);
  }

  const getDayOffset = (dateStr: string) => {
    const d = new Date(dateStr);
    const diffTime = d.getTime() - startDate.getTime();
    return Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  };

  const getDayDuration = (startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    const diffTime = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);
  };

  return (
    <div className="w-full h-screen pt-16 pb-6 px-4 bg-stone-100/90 dark:bg-stone-950 overflow-hidden flex flex-col">
      {/* Gantt Header Controls */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-200 dark:border-stone-800 shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-500" />
            <span>Gantt Schedule Timeline</span>
          </h2>
          <span className="text-xs text-stone-500 font-medium hidden sm:inline">
            July 15 - August 15, 2026
          </span>
        </div>

        <button
          onClick={onAddCard}
          className="px-3 py-1.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-white transition-colors rounded-xl text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Scheduled Card</span>
        </button>
      </div>

      {/* Gantt Chart Container */}
      <div className="flex-1 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm overflow-auto flex flex-col">
        {/* Timeline Header Row */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 sticky top-0 bg-stone-50 dark:bg-stone-900 z-10 shrink-0">
          <div className="w-64 shrink-0 p-3 text-xs font-bold uppercase tracking-wider text-stone-500 border-r border-stone-200 dark:border-stone-800">
            Task Name
          </div>
          <div className="flex-1 flex min-w-[960px]">
            {datesList.map((d, i) => {
              const isToday = d.toISOString().slice(0, 10) === '2026-07-27';
              const isWeekend = d.getDay() === 0 || d.getDay() === 6;

              return (
                <div
                  key={i}
                  className={`w-10 shrink-0 py-2 border-r border-stone-200/60 dark:border-stone-800/60 text-center text-[10px] flex flex-col items-center justify-center ${
                    isToday
                      ? 'bg-amber-100/80 dark:bg-amber-950/60 font-bold text-amber-950 dark:text-amber-300'
                      : isWeekend
                      ? 'bg-stone-100/50 dark:bg-stone-800/30 text-stone-400'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  <span className="font-bold">{d.getDate()}</span>
                  <span className="text-[9px] uppercase opacity-75">
                    {d.toLocaleDateString('en-US', { weekday: 'narrow' })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Task Bars List */}
        <div className="flex-1 divide-y divide-stone-100 dark:divide-stone-800/60">
          {cards.map((card) => {
            const startOffset = getDayOffset(card.startDate || '2026-07-20');
            const durationDays = getDayDuration(card.startDate || '2026-07-20', card.endDate || '2026-07-28');
            const colorConfig = COLOR_MAP[card.color] || COLOR_MAP.yellow;

            return (
              <div
                key={card.id}
                onClick={() => onCardClick(card)}
                className="flex items-center hover:bg-stone-50/80 dark:hover:bg-stone-800/40 transition-colors group cursor-pointer h-12"
              >
                {/* Task Title Cell */}
                <div className="w-64 shrink-0 px-3 flex items-center justify-between border-r border-stone-200 dark:border-stone-800">
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-200 truncate pr-2">
                    {card.title}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 shrink-0">
                    {card.volumeUnits} vol
                  </span>
                </div>

                {/* Timeline Grid & Bar */}
                <div className="flex-1 flex relative min-w-[960px] h-full items-center">
                  {/* Grid Lines */}
                  {datesList.map((d, i) => {
                    const isToday = d.toISOString().slice(0, 10) === '2026-07-27';
                    return (
                      <div
                        key={i}
                        className={`w-10 shrink-0 h-full border-r border-stone-100 dark:border-stone-800/40 ${
                          isToday ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                        }`}
                      />
                    );
                  })}

                  {/* Gantt Schedule Bar */}
                  <div
                    style={{
                      left: `${startOffset * 40}px`,
                      width: `${durationDays * 40}px`,
                      transform: `rotate(${card.tiltAngle * 0.3}deg)`,
                    }}
                    className={`absolute h-8 rounded-lg border ${colorConfig.bg} ${colorConfig.border} ${colorConfig.shadow} shadow-sm px-2.5 flex items-center justify-between text-xs font-bold transition-all group-hover:scale-[1.02] group-hover:shadow-md z-10`}
                  >
                    <span className="truncate text-[11px] font-bold text-stone-900">{card.title}</span>
                    <span className="text-[9px] font-mono opacity-80 shrink-0 ml-1">
                      {durationDays}d
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Card, COLOR_MAP } from '../../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Clock, CheckCircle, Flame } from 'lucide-react';

interface CalendarViewProps {
  cards: Card[];
  onCardClick: (card: Card) => void;
  onAddCardOnDate: (dateStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  cards,
  onCardClick,
  onAddCardOnDate,
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 6, 1)); // July 2026
  const [selectedDateStr, setSelectedDateStr] = useState('2026-07-27');

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // First day of month & total days
  const firstDay = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Filter cards for selected date (by start date or end date range)
  const selectedDateCards = cards.filter((c) => {
    if (!c.startDate) return false;
    if (c.startDate === selectedDateStr || c.endDate === selectedDateStr) return true;
    if (c.startDate <= selectedDateStr && c.endDate >= selectedDateStr) return true;
    return false;
  });

  return (
    <div className="w-full h-screen pt-16 pb-6 px-4 bg-stone-100/90 dark:bg-stone-950 overflow-hidden flex flex-col lg:flex-row gap-4">
      {/* Left: Desk Planner Calendar Grid */}
      <div className="flex-1 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 p-4 shadow-sm flex flex-col">
        {/* Calendar Navigation Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800 mb-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{monthName}</h2>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentMonth(new Date(2026, 6, 1))}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 text-center text-xs font-bold uppercase tracking-wider text-stone-400 py-1 border-b border-stone-100 dark:border-stone-800">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Month Grid Cells */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr gap-1 pt-1 overflow-y-auto">
          {/* Blank padding cells */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`blank-${i}`} className="p-1 min-h-[70px] bg-stone-50/40 dark:bg-stone-900/30 rounded-xl opacity-30" />
          ))}

          {/* Days */}
          {Array.from({ length: totalDaysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const formattedDay = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
            const formattedMonth = month + 1 < 10 ? `0${month + 1}` : `${month + 1}`;
            const dateStr = `${year}-${formattedMonth}-${formattedDay}`;

            const isToday = dateStr === '2026-07-27';
            const isSelected = dateStr === selectedDateStr;

            const dayCards = cards.filter(
              (c) => c.startDate === dateStr || c.endDate === dateStr
            );

            return (
              <div
                key={dateStr}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`p-1.5 min-h-[75px] rounded-xl border transition-all flex flex-col justify-between cursor-pointer group ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 ring-2 ring-amber-400/40'
                    : isToday
                    ? 'border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900'
                    : 'border-stone-200/60 dark:border-stone-800/60 bg-white/60 dark:bg-stone-900/40 hover:bg-stone-100/80 dark:hover:bg-stone-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                      isToday
                        ? 'bg-amber-400 text-amber-950'
                        : 'text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {dayNum}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddCardOnDate(dateStr);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-200 hover:scale-110 transition-all"
                    title="Add task on date"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Day Post-it Cards Thumbnails */}
                <div className="space-y-1 mt-1 flex-1 overflow-hidden">
                  {dayCards.slice(0, 2).map((c) => {
                    const colorConfig = COLOR_MAP[c.color] || COLOR_MAP.yellow;
                    return (
                      <div
                        key={c.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCardClick(c);
                        }}
                        style={{ transform: `rotate(${c.tiltAngle * 0.4}deg)` }}
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border truncate ${colorConfig.bg} ${colorConfig.border} ${colorConfig.text} shadow-2xs hover:scale-105 transition-transform`}
                      >
                        {c.title}
                      </div>
                    );
                  })}
                  {dayCards.length > 2 && (
                    <div className="text-[9px] font-bold text-stone-400 px-1">
                      +{dayCards.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Desk Schedule Details Panel */}
      <div className="w-full lg:w-80 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 p-4 shadow-sm flex flex-col shrink-0">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800 mb-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Desk Schedule</h3>
            <p className="text-sm font-bold text-stone-900 dark:text-stone-100">{selectedDateStr}</p>
          </div>

          <button
            onClick={() => onAddCardOnDate(selectedDateStr)}
            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-500 text-amber-950 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        </div>

        {/* Selected Date Cards */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {selectedDateCards.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-xl">
              <CalendarIcon className="w-8 h-8 text-stone-300 mb-2" />
              <p className="text-xs text-stone-500 font-medium">No tasks scheduled for {selectedDateStr}</p>
              <button
                onClick={() => onAddCardOnDate(selectedDateStr)}
                className="mt-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
              >
                + Schedule a new post-it
              </button>
            </div>
          ) : (
            selectedDateCards.map((card) => {
              const colorConfig = COLOR_MAP[card.color] || COLOR_MAP.yellow;
              return (
                <div
                  key={card.id}
                  onClick={() => onCardClick(card)}
                  style={{ transform: `rotate(${card.tiltAngle}deg)` }}
                  className={`p-3.5 rounded-xl border ${colorConfig.bg} ${colorConfig.border} ${colorConfig.text} shadow-md hover:shadow-lg transition-all cursor-pointer`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                      {card.status.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-[10px] font-bold">{card.volumeUnits} vol</span>
                  </div>
                  <div className="font-bold text-xs mb-1">{card.title}</div>
                  <p className="text-[11px] opacity-80 line-clamp-2">{card.description}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

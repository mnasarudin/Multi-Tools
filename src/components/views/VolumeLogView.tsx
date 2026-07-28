import React, { useState } from 'react';
import { Card, COLOR_MAP } from '../../types';
import { BarChart3, TrendingUp, CheckCircle, Zap, Plus, Activity, Layers, Calendar } from 'lucide-react';

interface VolumeLogViewProps {
  cards: Card[];
  onCardClick: (card: Card) => void;
  onUpdateCardVolume: (cardId: string, additionalUnits: number) => void;
}

export const VolumeLogView: React.FC<VolumeLogViewProps> = ({
  cards,
  onCardClick,
  onUpdateCardVolume,
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string>(cards[0]?.id || '');
  const [logUnits, setLogUnits] = useState<number>(5);

  // Calculate total volume units logged across all cards
  const totalVolume = cards.reduce((acc, c) => acc + (c.volumeUnits || 0), 0);
  const completedCards = cards.filter((c) => c.status === 'done');
  const completedVolume = completedCards.reduce((acc, c) => acc + (c.volumeUnits || 0), 0);

  // Daily log breakdown
  const dailyLogsMap: Record<string, number> = {};
  cards.forEach((c) => {
    if (c.volumeLoggedDates) {
      Object.entries(c.volumeLoggedDates).forEach(([date, units]) => {
        dailyLogsMap[date] = (dailyLogsMap[date] || 0) + (Number(units) || 0);
      });
    }
  });

  const recentDates = ['2026-07-22', '2026-07-23', '2026-07-24', '2026-07-25', '2026-07-26', '2026-07-27'];
  const maxDailyVolume = Math.max(...recentDates.map((d) => dailyLogsMap[d] || 0), 10);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCardId || logUnits <= 0) return;
    onUpdateCardVolume(selectedCardId, logUnits);
  };

  return (
    <div className="w-full h-screen pt-16 pb-6 px-4 bg-stone-100/90 dark:bg-stone-950 overflow-y-auto">
      {/* Top Volume Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Volume Logged</span>
            <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-mono mt-0.5">
              {totalVolume} <span className="text-xs font-normal text-stone-500">units</span>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Completed Output</span>
            <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-mono mt-0.5">
              {completedVolume} <span className="text-xs font-normal text-stone-500">units</span>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Completion Rate</span>
            <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-mono mt-0.5">
              {totalVolume > 0 ? Math.round((completedVolume / totalVolume) * 100) : 0}%
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Active Work Cards</span>
            <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-mono mt-0.5">
              {cards.length} <span className="text-xs font-normal text-stone-500">tasks</span>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Bar Chart & Volume Log Entry */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Throughput Chart */}
          <div className="p-5 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800 mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-500" />
                <span>Daily Volume Throughput (Logged Output)</span>
              </h3>
              <span className="text-xs font-mono text-stone-500">Target: 20 units/day</span>
            </div>

            {/* Bar Chart Visual */}
            <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2">
              {recentDates.map((dateStr) => {
                const vol = dailyLogsMap[dateStr] || 0;
                const heightPercent = Math.max(8, Math.round((vol / maxDailyVolume) * 100));

                return (
                  <div key={dateStr} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300 group-hover:scale-110 transition-transform">
                      {vol}
                    </span>
                    <div className="w-full max-w-[48px] bg-stone-100 dark:bg-stone-800 rounded-t-xl h-36 flex items-end p-1">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full bg-gradient-to-t from-amber-500 to-amber-300 rounded-t-lg transition-all duration-300 group-hover:brightness-110"
                      />
                    </div>
                    <span className="text-[10px] font-mono text-stone-400">
                      {dateStr.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Volume Logger Form */}
          <div className="p-5 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-500" />
              <span>Log Volume Entry</span>
            </h3>

            <form onSubmit={handleLogSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Select Task Card</label>
                <select
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value)}
                  className="w-full text-xs font-semibold bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none"
                >
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.volumeUnits} vol)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Add Units Today</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={logUnits}
                    onChange={(e) => setLogUnits(parseInt(e.target.value) || 1)}
                    className="w-full text-xs font-bold bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0"
                  >
                    Log
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Right Col: Volume breakdown by Card */}
        <div className="p-5 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 pb-3 border-b border-stone-200 dark:border-stone-800 mb-3">
            Volume Breakdown per Card
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {cards.map((card) => {
              const colorConfig = COLOR_MAP[card.color] || COLOR_MAP.yellow;
              return (
                <div
                  key={card.id}
                  onClick={() => onCardClick(card)}
                  style={{ transform: `rotate(${card.tiltAngle * 0.3}deg)` }}
                  className={`p-3 rounded-xl border ${colorConfig.bg} ${colorConfig.border} ${colorConfig.text} shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-between`}
                >
                  <div className="pr-2 truncate">
                    <div className="font-bold text-xs truncate">{card.title}</div>
                    <div className="text-[10px] opacity-75 capitalize">{card.status.replace('_', ' ')}</div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-extrabold px-2 py-1 rounded bg-black/5 dark:bg-white/10">
                      {card.volumeUnits} vol
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

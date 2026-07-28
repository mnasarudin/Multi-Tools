import React, { useState } from 'react';
import { Card, CardStatus, COLOR_MAP } from '../../types';
import { Plus, MessageSquare, Pin, ArrowRight, ArrowLeft } from 'lucide-react';

interface KanbanViewProps {
  cards: Card[];
  onCardClick: (card: Card) => void;
  onUpdateCardStatus: (cardId: string, status: CardStatus) => void;
  onAddCardInColumn: (status: CardStatus) => void;
}

const COLUMNS: { id: CardStatus; title: string; badge: string; colorClass: string }[] = [
  { id: 'backlog', title: 'Backlog', badge: '📋', colorClass: 'border-stone-300 dark:border-stone-700' },
  { id: 'todo', title: 'To Do', badge: '💡', colorClass: 'border-amber-300 dark:border-amber-700/60' },
  { id: 'in_progress', title: 'In Progress', badge: '⚡', colorClass: 'border-blue-300 dark:border-blue-700/60' },
  { id: 'review', title: 'Review', badge: '🔍', colorClass: 'border-purple-300 dark:border-purple-700/60' },
  { id: 'done', title: 'Done', badge: '✅', colorClass: 'border-emerald-300 dark:border-emerald-700/60' },
];

export const KanbanView: React.FC<KanbanViewProps> = ({
  cards,
  onCardClick,
  onUpdateCardStatus,
  onAddCardInColumn,
}) => {
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    setDraggedCardId(cardId);
    e.dataTransfer.setData('text/plain', cardId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStatus: CardStatus) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
    if (cardId) {
      onUpdateCardStatus(cardId, targetStatus);
    }
    setDraggedCardId(null);
  };

  return (
    <div className="w-full h-screen pt-16 pb-6 px-4 overflow-x-auto bg-stone-100/90 dark:bg-stone-950 flex gap-4">
      {COLUMNS.map((col) => {
        const columnCards = cards.filter((c) => c.status === col.id);

        return (
          <div
            key={col.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
            className="w-80 shrink-0 flex flex-col h-full bg-white/60 dark:bg-stone-900/60 backdrop-blur-md rounded-2xl border border-stone-200 dark:border-stone-800 p-3 shadow-xs"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-stone-200/80 dark:border-stone-800 px-1">
              <div className="flex items-center gap-2">
                <span className="text-base">{col.badge}</span>
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-800 dark:text-stone-200">
                  {col.title}
                </h3>
                <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                  {columnCards.length}
                </span>
              </div>

              <button
                onClick={() => onAddCardInColumn(col.id)}
                className="p-1 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors"
                title={`Add note to ${col.title}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Column Cards List */}
            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
              {columnCards.length === 0 ? (
                <div className="h-32 flex items-center justify-center border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-xl text-stone-400 text-xs italic">
                  Drop card here
                </div>
              ) : (
                columnCards.map((card) => {
                  const colorConfig = COLOR_MAP[card.color] || COLOR_MAP.yellow;

                  return (
                    <div
                      key={card.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, card.id)}
                      onClick={() => onCardClick(card)}
                      style={{
                        transform: `rotate(${card.tiltAngle}deg)`,
                      }}
                      className={`relative p-3.5 rounded-xl border ${colorConfig.bg} ${colorConfig.border} ${colorConfig.text} ${colorConfig.shadow} shadow-md hover:shadow-xl hover:scale-[1.02] transition-all cursor-grab active:cursor-grabbing group`}
                    >
                      {/* Tape effect */}
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-8 h-3 bg-amber-200/50 backdrop-blur-xs border border-amber-300/60 rounded-xs shadow-2xs rotate-1deg" />

                      {card.pinned && (
                        <div className="absolute top-2 right-2">
                          <Pin className="w-3 h-3 fill-amber-500 text-amber-700" />
                        </div>
                      )}

                      <div className="font-bold text-xs leading-snug mb-1.5 pr-3">{card.title}</div>

                      <p className="text-[11px] opacity-80 leading-relaxed line-clamp-2 mb-2.5 font-medium">
                        {card.description || 'No description...'}
                      </p>

                      {/* Labels */}
                      {card.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {card.labels.map((lbl) => (
                            <span
                              key={lbl.id}
                              className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-white/70 dark:bg-stone-900/70 text-stone-800 dark:text-stone-200 border border-stone-300/40"
                            >
                              {lbl.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-1.5 border-t border-black/10 text-[10px] font-medium opacity-80">
                        <span className="font-mono">
                          {card.volumeUnits ? `${card.volumeUnits} vol` : ''}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {card.comments.length > 0 && (
                            <span className="flex items-center gap-0.5">
                              <MessageSquare className="w-3 h-3" />
                              {card.comments.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

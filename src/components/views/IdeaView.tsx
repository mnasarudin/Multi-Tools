import React, { useState, useRef } from 'react';
import { Card, COLOR_MAP } from '../../types';
import { Pin, MessageSquare, Plus, Sparkles, ZoomIn, ZoomOut, RotateCcw, Move } from 'lucide-react';

interface IdeaViewProps {
  cards: Card[];
  onCardClick: (card: Card) => void;
  onUpdateCardPosition: (cardId: string, x: number, y: number) => void;
  onAddCard: (x?: number, y?: number) => void;
}

export const IdeaView: React.FC<IdeaViewProps> = ({
  cards,
  onCardClick,
  onUpdateCardPosition,
  onAddCard,
}) => {
  const [zoom, setZoom] = useState(1);
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent, card: Card) => {
    e.stopPropagation();
    if (e.button !== 0) return; // Left click only

    setDraggingCardId(card.id);
    dragOffsetRef.current = {
      x: e.clientX - card.x * zoom,
      y: e.clientY - card.y * zoom,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingCardId) return;

    const newX = Math.max(20, Math.round((e.clientX - dragOffsetRef.current.x) / zoom));
    const newY = Math.max(80, Math.round((e.clientY - dragOffsetRef.current.y) / zoom));

    onUpdateCardPosition(draggingCardId, newX, newY);
  };

  const handleMouseUp = () => {
    setDraggingCardId(null);
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent) => {
    if (e.target !== containerRef.current) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = Math.max(40, Math.round((e.clientX - rect.left) / zoom));
    const y = Math.max(80, Math.round((e.clientY - rect.top) / zoom));

    onAddCard(x, y);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleCanvasDoubleClick}
      className="relative w-full h-screen overflow-auto bg-stone-100/90 dark:bg-stone-950 select-none cursor-crosshair pt-16"
      style={{
        backgroundImage: `radial-gradient(circle, rgba(160, 160, 160, 0.18) 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
      }}
    >
      {/* Background Hint Banner */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-none px-4 py-1.5 rounded-full bg-white/70 dark:bg-stone-900/70 border border-stone-200 dark:border-stone-800 text-[11px] font-medium text-stone-500 backdrop-blur-xs shadow-xs">
        💡 Infinite Brainstorm Canvas • Double click anywhere to post note • Drag cards to organize
      </div>

      {/* Canvas Zoom Controls */}
      <div className="fixed bottom-5 right-5 z-20 flex items-center gap-1.5 p-1 bg-white/90 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 rounded-xl shadow-lg backdrop-blur-md">
        <button
          onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
          className="p-1.5 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300 px-1 min-w-[36px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.min(1.4, z + 0.1))}
          className="p-1.5 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom(1)}
          className="p-1.5 text-stone-500 hover:text-stone-800 dark:hover:text-stone-100 rounded-lg transition-colors ml-1"
          title="Reset Zoom"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Post-it Cards Stage */}
      <div
        className="relative w-[3000px] h-[2000px] transition-transform duration-75 origin-top-left"
        style={{ transform: `scale(${zoom})` }}
      >
        {cards.map((card) => {
          const color = COLOR_MAP[card.color] || COLOR_MAP.yellow;
          const isDragging = draggingCardId === card.id;

          return (
            <div
              key={card.id}
              onMouseDown={(e) => handleMouseDown(e, card)}
              onClick={() => onCardClick(card)}
              style={{
                left: `${card.x}px`,
                top: `${card.y}px`,
                transform: `rotate(${card.tiltAngle}deg) ${isDragging ? 'scale(1.05)' : ''}`,
              }}
              className={`absolute w-64 p-4 rounded-xl border ${color.bg} ${color.border} ${color.text} ${color.shadow} transition-all duration-150 cursor-grab active:cursor-grabbing group hover:shadow-xl hover:scale-[1.02] hover:z-20 ${
                isDragging ? 'shadow-2xl z-30 opacity-95 ring-2 ring-amber-400' : 'shadow-md'
              }`}
            >
              {/* Post-it Tape / Pin Effect */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-4 bg-amber-200/50 backdrop-blur-xs border border-amber-300/60 rounded-xs shadow-xs rotate-[-1deg]" />

              {/* Pin indicator */}
              {card.pinned && (
                <div className="absolute top-2 right-2 text-amber-700 font-bold">
                  <Pin className="w-3.5 h-3.5 fill-amber-500" />
                </div>
              )}

              {/* Card Title */}
              <div className="font-bold text-sm leading-tight mb-2 pr-4">{card.title}</div>

              {/* Description Snippet */}
              <p className="text-xs opacity-85 leading-relaxed line-clamp-3 mb-3 font-medium">
                {card.description || 'No description added yet...'}
              </p>

              {/* Label Chips */}
              {card.labels.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {card.labels.slice(0, 3).map((lbl) => (
                    <span
                      key={lbl.id}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/60 dark:bg-stone-900/60 border border-stone-300/40 text-stone-800 dark:text-stone-200"
                    >
                      {lbl.name}
                    </span>
                  ))}
                  {card.labels.length > 3 && (
                    <span className="text-[10px] font-bold opacity-60">+{card.labels.length - 3}</span>
                  )}
                </div>
              )}

              {/* Card Footer (Comments & Status) */}
              <div className="flex items-center justify-between pt-2 border-t border-black/10 text-[11px] font-medium opacity-80">
                <span className="capitalize text-[10px] uppercase tracking-wider font-bold">
                  {card.status.replace('_', ' ')}
                </span>

                <div className="flex items-center gap-2">
                  {card.volumeUnits > 0 && (
                    <span className="font-mono text-[10px] bg-black/5 px-1.5 py-0.2 rounded font-bold">
                      {card.volumeUnits} vol
                    </span>
                  )}
                  {card.comments.length > 0 && (
                    <span className="flex items-center gap-1 font-semibold">
                      <MessageSquare className="w-3 h-3" />
                      {card.comments.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

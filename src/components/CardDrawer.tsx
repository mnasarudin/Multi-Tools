import React, { useState } from 'react';
import { Card, CardStatus, PostItColor, COLOR_MAP, Label } from '../types';
import { DEFAULT_LABELS } from '../data/initialData';
import {
  X,
  Sparkles,
  Send,
  Tag,
  Calendar,
  BarChart2,
  CheckCircle2,
  Clock,
  RotateCcw,
  Bot,
  User,
  Trash2,
  Pin,
  ExternalLink,
} from 'lucide-react';

interface CardDrawerProps {
  card: Card | null;
  onClose: () => void;
  onUpdateCard: (updatedCard: Card) => void;
  onDeleteCard: (cardId: string) => void;
  workspaceName: string;
}

export const CardDrawer: React.FC<CardDrawerProps> = ({
  card,
  onClose,
  onUpdateCard,
  onDeleteCard,
  workspaceName,
}) => {
  if (!card) return null;

  const [commentText, setCommentText] = useState('');
  const [isAskingHermes, setIsAskingHermes] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'hermes'>('details');

  const colorConfig = COLOR_MAP[card.color] || COLOR_MAP.yellow;

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateCard({ ...card, title: e.target.value, updatedAt: new Date().toISOString() });
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdateCard({ ...card, description: e.target.value, updatedAt: new Date().toISOString() });
  };

  const handleStatusChange = (status: CardStatus) => {
    onUpdateCard({ ...card, status, updatedAt: new Date().toISOString() });
  };

  const handleColorChange = (color: PostItColor) => {
    onUpdateCard({ ...card, color, updatedAt: new Date().toISOString() });
  };

  const handleTiltChange = (delta: number) => {
    const newAngle = Math.min(4, Math.max(-4, parseFloat((card.tiltAngle + delta).toFixed(1))));
    onUpdateCard({ ...card, tiltAngle: newAngle, updatedAt: new Date().toISOString() });
  };

  const handleTogglePin = () => {
    onUpdateCard({ ...card, pinned: !card.pinned, updatedAt: new Date().toISOString() });
  };

  const handleToggleLabel = (label: Label) => {
    const exists = card.labels.some((l) => l.id === label.id);
    const newLabels = exists ? card.labels.filter((l) => l.id !== label.id) : [...card.labels, label];
    onUpdateCard({ ...card, labels: newLabels, updatedAt: new Date().toISOString() });
  };

  const handleDateChange = (field: 'startDate' | 'endDate', val: string) => {
    onUpdateCard({ ...card, [field]: val, updatedAt: new Date().toISOString() });
  };

  const handleVolumeChange = (val: number) => {
    onUpdateCard({ ...card, volumeUnits: Math.max(0, val), updatedAt: new Date().toISOString() });
  };

  const handleAddUserComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: `c-${Date.now()}`,
      author: 'user' as const,
      authorName: 'You (Co-worker)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      text: commentText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedComments = [...card.comments, newComment];
    onUpdateCard({ ...card, comments: updatedComments, updatedAt: new Date().toISOString() });
    setCommentText('');
  };

  const handleAskHermes = async (promptQuery?: string) => {
    const query = promptQuery || commentText;
    if (!query.trim()) return;

    // 1. Add user query to comment thread
    const userComment = {
      id: `c-${Date.now()}`,
      author: 'user' as const,
      authorName: 'You (Co-worker)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    let currentComments = [...card.comments, userComment];
    onUpdateCard({ ...card, comments: currentComments, updatedAt: new Date().toISOString() });
    setCommentText('');
    setIsAskingHermes(true);

    try {
      const res = await fetch('/api/hermes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          cardContext: {
            title: card.title,
            description: card.description,
            status: card.status,
            workspaceName,
            labels: card.labels.map((l) => l.name),
          },
        }),
      });

      const data = await res.json();
      const hermesResponseText = data.response || "I've analyzed the request and updated my recommendations.";

      const hermesComment = {
        id: `c-hermes-${Date.now()}`,
        author: 'hermes' as const,
        authorName: 'Hermes Agent',
        avatar: '🤖',
        text: hermesResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAi: true,
      };

      onUpdateCard({
        ...card,
        comments: [...currentComments, hermesComment],
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error(err);
      const errComment = {
        id: `c-err-${Date.now()}`,
        author: 'hermes' as const,
        authorName: 'Hermes Agent',
        avatar: '🤖',
        text: 'I could not process the request right now. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAi: true,
      };
      onUpdateCard({
        ...card,
        comments: [...currentComments, errComment],
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setIsAskingHermes(false);
    }
  };

  const colorsList: PostItColor[] = ['yellow', 'pink', 'mint', 'sky', 'lavender', 'peach', 'cream'];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="pointer-events-auto absolute inset-0 bg-stone-900/30 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Slide Drawer Container */}
      <div className="pointer-events-auto relative w-full max-w-xl h-full bg-white dark:bg-stone-900 shadow-2xl border-l border-stone-200 dark:border-stone-800 flex flex-col z-10 transform transition-transform animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className={`p-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between ${colorConfig.headerBg}`}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/70 dark:bg-stone-900/70 text-stone-800 dark:text-stone-200 border border-stone-300/50">
              Post-it Card
            </span>
            <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
              in <strong className="text-stone-900 dark:text-stone-100">{workspaceName}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleTogglePin}
              title={card.pinned ? 'Unpin Card' : 'Pin Card'}
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                card.pinned ? 'bg-amber-400 text-amber-950 font-semibold' : 'hover:bg-white/60 dark:hover:bg-stone-800 text-stone-600'
              }`}
            >
              <Pin className="w-4 h-4" />
            </button>

            <button
              onClick={() => onDeleteCard(card.id)}
              title="Delete Card"
              className="p-1.5 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-500 hover:bg-white/60 dark:hover:bg-stone-800 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Post-it Color & Tilt Selector Bar */}
        <div className="px-5 py-2.5 bg-stone-50 dark:bg-stone-900/50 border-b border-stone-200/80 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Post-it Colors */}
          <div className="flex items-center gap-1.5">
            <span className="text-stone-500 font-medium mr-1">Color:</span>
            {colorsList.map((c) => (
              <button
                key={c}
                onClick={() => handleColorChange(c)}
                className={`w-5 h-5 rounded-full border border-stone-300 dark:border-stone-700 transition-transform ${
                  COLOR_MAP[c].headerBg
                } ${card.color === c ? 'ring-2 ring-stone-900 dark:ring-stone-100 scale-110' : 'hover:scale-105'}`}
              />
            ))}
          </div>

          {/* Tilt Adjustment */}
          <div className="flex items-center gap-2">
            <span className="text-stone-500 font-medium">Tilt:</span>
            <button
              onClick={() => handleTiltChange(-0.5)}
              className="px-2 py-0.5 rounded bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100"
            >
              -0.5°
            </button>
            <span className="font-mono font-bold text-stone-800 dark:text-stone-200 min-w-[38px] text-center">
              {card.tiltAngle > 0 ? `+${card.tiltAngle}°` : `${card.tiltAngle}°`}
            </span>
            <button
              onClick={() => handleTiltChange(0.5)}
              className="px-2 py-0.5 rounded bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100"
            >
              +0.5°
            </button>
          </div>
        </div>

        {/* Tab Navigation (Details vs Hermes Agent Interaction) */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 px-5 bg-white dark:bg-stone-900">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'details'
                ? 'border-amber-500 text-stone-900 dark:text-stone-100'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <span>Card Details</span>
          </button>
          <button
            onClick={() => setActiveTab('hermes')}
            className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'hermes'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Hermes Agent & Coworkers</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-[10px] text-indigo-700 dark:text-indigo-300">
              {card.comments.length}
            </span>
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {activeTab === 'details' ? (
            <>
              {/* Card Title */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  Card Title
                </label>
                <input
                  type="text"
                  value={card.title}
                  onChange={handleTitleChange}
                  placeholder="Enter card title..."
                  className="w-full text-lg font-bold text-stone-900 dark:text-stone-100 bg-transparent border-b border-stone-200 dark:border-stone-800 pb-1 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              {/* Status & Volume Units */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    Status
                  </label>
                  <select
                    value={card.status}
                    onChange={(e) => handleStatusChange(e.target.value as CardStatus)}
                    className="w-full text-xs font-semibold bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  >
                    <option value="backlog">📋 Backlog</option>
                    <option value="todo">💡 To Do</option>
                    <option value="in_progress">⚡ In Progress</option>
                    <option value="review">🔍 Review</option>
                    <option value="done">✅ Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    Volume Units (Log)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <BarChart2 className="w-4 h-4 text-stone-400" />
                    <input
                      type="number"
                      min="0"
                      value={card.volumeUnits}
                      onChange={(e) => handleVolumeChange(parseInt(e.target.value) || 0)}
                      className="w-full text-xs font-semibold bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* Start Date & End Date (Gantt & Calendar) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={card.startDate}
                    onChange={(e) => handleDateChange('startDate', e.target.value)}
                    className="w-full text-xs font-medium bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={card.endDate}
                    onChange={(e) => handleDateChange('endDate', e.target.value)}
                    className="w-full text-xs font-medium bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>
              </div>

              {/* Label / Tags */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Labels & Tags
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_LABELS.map((lbl) => {
                    const isSelected = card.labels.some((l) => l.id === lbl.id);
                    return (
                      <button
                        key={lbl.id}
                        type="button"
                        onClick={() => handleToggleLabel(lbl)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          isSelected
                            ? `${lbl.color} ring-1 ring-stone-900/20 font-semibold scale-105`
                            : 'bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-500 hover:text-stone-800'
                        }`}
                      >
                        {lbl.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Description & Notes
                  </label>
                  <button
                    onClick={() => handleAskHermes('🤖 Hermes: Expand this task description with clear acceptance criteria and steps.')}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Hermes AI Auto-Format</span>
                  </button>
                </div>
                <textarea
                  value={card.description}
                  onChange={handleDescriptionChange}
                  rows={5}
                  placeholder="Add detailed task notes, criteria, or context..."
                  className="w-full text-xs leading-relaxed bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 rounded-xl p-3 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-colors resize-none"
                />
              </div>
            </>
          ) : (
            /* Hermes Agent & Coworkers Thread */
            <div className="space-y-4">
              <div className="p-3 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 rounded-xl text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Hermes Agent is active in this card thread</p>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    Ask Hermes Agent for task advice, volume estimates, subtask breakdowns, or quick feedback.
                  </p>
                </div>
              </div>

              {/* Quick AI Action Pills */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleAskHermes('Break this card down into 3-4 concrete step-by-step subtasks.')}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-[11px] text-stone-700 dark:text-stone-300 transition-colors border border-stone-200 dark:border-stone-700 flex items-center gap-1"
                >
                  ⚡ Break into subtasks
                </button>
                <button
                  onClick={() => handleAskHermes('Give 2-3 constructive recommendations to optimize this task.')}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-[11px] text-stone-700 dark:text-stone-300 transition-colors border border-stone-200 dark:border-stone-700 flex items-center gap-1"
                >
                  💡 Critique & Refine
                </button>
                <button
                  onClick={() => handleAskHermes('Estimate the volume units and effort required for completion.')}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-[11px] text-stone-700 dark:text-stone-300 transition-colors border border-stone-200 dark:border-stone-700 flex items-center gap-1"
                >
                  ⏱️ Estimate Volume & Effort
                </button>
              </div>

              {/* Comments Timeline */}
              <div className="space-y-3 pt-2">
                {card.comments.length === 0 ? (
                  <p className="text-center text-xs text-stone-400 py-6 italic">
                    No comments yet. Start a discussion or ask Hermes Agent!
                  </p>
                ) : (
                  card.comments.map((cm) => (
                    <div
                      key={cm.id}
                      className={`p-3 rounded-xl border text-xs space-y-1.5 transition-all ${
                        cm.isAi
                          ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-200/80 dark:border-indigo-800/80'
                          : 'bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {cm.isAi ? (
                            <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[11px]">
                              🤖
                            </span>
                          ) : (
                            <img
                              src={cm.avatar}
                              alt={cm.authorName}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                          )}
                          <span className="font-semibold text-stone-900 dark:text-stone-100">
                            {cm.authorName}
                          </span>
                          {cm.isAi && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-200 text-indigo-800 font-bold uppercase tracking-wider">
                              AI Coworker
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-400">{cm.timestamp}</span>
                      </div>
                      <p className="text-stone-700 dark:text-stone-300 whitespace-pre-wrap leading-relaxed">
                        {cm.text}
                      </p>
                    </div>
                  ))
                )}

                {isAskingHermes && (
                  <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/40 rounded-xl text-xs text-indigo-600 flex items-center gap-2 animate-pulse">
                    <Sparkles className="w-4 h-4 text-indigo-500 animate-spin" />
                    <span>Hermes Agent is thinking and crafting a response...</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Textbox for Comments & AI Chat */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
          <form onSubmit={handleAddUserComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Ask @Hermes or leave a note..."
              className="flex-1 text-xs bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />

            <button
              type="button"
              onClick={() => handleAskHermes()}
              disabled={isAskingHermes || !commentText.trim()}
              title="Ask Hermes Agent"
              className="px-3 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hermes</span>
            </button>

            <button
              type="submit"
              disabled={!commentText.trim()}
              title="Post Comment"
              className="p-2.5 bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 disabled:opacity-40 rounded-xl transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Workspace } from '../types';
import { X, Plus, Layers, Check } from 'lucide-react';

interface WorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onCreateWorkspace: (name: string, description: string) => void;
}

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  isOpen,
  onClose,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onCreateWorkspace,
}) => {
  const [newWsName, setNewWsName] = useState('');
  const [newWsDesc, setNewWsDesc] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    onCreateWorkspace(newWsName.trim(), newWsDesc.trim());
    setNewWsName('');
    setNewWsDesc('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">Workspaces</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-800 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Existing Workspaces List */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
            Active Workspaces
          </label>
          {workspaces.map((ws) => {
            const isActive = ws.id === activeWorkspaceId;
            return (
              <button
                key={ws.id}
                onClick={() => {
                  onSelectWorkspace(ws.id);
                  onClose();
                }}
                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                  isActive
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 ring-1 ring-amber-400/50'
                    : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/50'
                }`}
              >
                <div>
                  <div className="font-bold text-xs text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <span>{ws.name}</span>
                  </div>
                  {ws.description && (
                    <p className="text-[11px] text-stone-500 mt-0.5">{ws.description}</p>
                  )}
                </div>

                {isActive && (
                  <span className="p-1 rounded-full bg-amber-400 text-amber-950">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Create New Workspace Form */}
        <form onSubmit={handleCreate} className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
            Create New Workspace
          </label>
          <input
            type="text"
            value={newWsName}
            onChange={(e) => setNewWsName(e.target.value)}
            placeholder="e.g., ⚡ Marketing v2 or 📱 Mobile App"
            className="w-full text-xs bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
          <input
            type="text"
            value={newWsDesc}
            onChange={(e) => setNewWsDesc(e.target.value)}
            placeholder="Brief description..."
            className="w-full text-xs bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-stone-800 dark:text-stone-200 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newWsName.trim()}
            className="w-full py-2 bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 disabled:opacity-50 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Workspace</span>
          </button>
        </form>
      </div>
    </div>
  );
};

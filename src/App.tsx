import React, { useState, useEffect } from 'react';
import { ViewType, Card, Workspace, CardStatus, PostItColor } from './types';
import { INITIAL_WORKSPACES, INITIAL_CARDS, DEFAULT_LABELS } from './data/initialData';
import { Navigation } from './components/Navigation';
import { CardDrawer } from './components/CardDrawer';
import { WorkspaceModal } from './components/WorkspaceModal';
import { IdeaView } from './components/views/IdeaView';
import { KanbanView } from './components/views/KanbanView';
import { GanttView } from './components/views/GanttView';
import { CalendarView } from './components/views/CalendarView';
import { VolumeLogView } from './components/views/VolumeLogView';

export default function App() {
  // Persistence for Workspaces
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => {
    const saved = localStorage.getItem('hermes_workspaces');
    return saved ? JSON.parse(saved) : INITIAL_WORKSPACES;
  });

  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(() => {
    return workspaces[0]?.id || 'ws-core';
  });

  // Persistence for Cards
  const [cards, setCards] = useState<Card[]>(() => {
    const saved = localStorage.getItem('hermes_cards');
    return saved ? JSON.parse(saved) : INITIAL_CARDS;
  });

  const [currentView, setCurrentView] = useState<ViewType>('idea');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('hermes_workspaces', JSON.stringify(workspaces));
  }, [workspaces]);

  useEffect(() => {
    localStorage.setItem('hermes_cards', JSON.stringify(cards));
  }, [cards]);

  // Active workspace cards filter
  const currentWorkspaceCards = cards.filter((c) => c.workspaceId === activeWorkspaceId);
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const activeCard = cards.find((c) => c.id === selectedCardId) || null;

  // Handlers for cards
  const handleUpdateCard = (updatedCard: Card) => {
    setCards((prev) => prev.map((c) => (c.id === updatedCard.id ? updatedCard : c)));
  };

  const handleDeleteCard = (cardId: string) => {
    setCards((prev) => prev.filter((c) => c.id !== cardId));
    if (selectedCardId === cardId) setSelectedCardId(null);
  };

  const handleUpdateCardPosition = (cardId: string, x: number, y: number) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, x, y, updatedAt: new Date().toISOString() } : c))
    );
  };

  const handleUpdateCardStatus = (cardId: string, status: CardStatus) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, status, updatedAt: new Date().toISOString() } : c))
    );
  };

  const handleUpdateCardVolume = (cardId: string, additionalUnits: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const newVolume = (c.volumeUnits || 0) + additionalUnits;
        const currentDates = c.volumeLoggedDates || {};
        const newDates = {
          ...currentDates,
          [today]: (currentDates[today] || 0) + additionalUnits,
        };
        return {
          ...c,
          volumeUnits: newVolume,
          volumeLoggedDates: newDates,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  // Helper to add card with playful tilted post-it attributes
  const handleAddCard = (x?: number, y?: number, status: CardStatus = 'todo', dateStr?: string) => {
    const postItColors: PostItColor[] = ['yellow', 'pink', 'mint', 'sky', 'lavender', 'peach', 'cream'];
    const randomColor = postItColors[Math.floor(Math.random() * postItColors.length)];
    // Random tilt between -2.5 and +2.5 degrees
    const randomTilt = parseFloat(((Math.random() - 0.5) * 5).toFixed(1));

    const defaultX = x ?? 100 + (currentWorkspaceCards.length % 5) * 60;
    const defaultY = y ?? 120 + (currentWorkspaceCards.length % 5) * 40;

    const todayStr = dateStr || new Date().toISOString().slice(0, 10);

    const newCard: Card = {
      id: `card-${Date.now()}`,
      workspaceId: activeWorkspaceId,
      title: 'New Brainstorm Note',
      description: 'Double click card to edit details or ask Hermes Agent for subtasks.',
      color: randomColor,
      tiltAngle: randomTilt,
      status: status,
      labels: [DEFAULT_LABELS[0]],
      x: defaultX,
      y: defaultY,
      startDate: todayStr,
      endDate: todayStr,
      volumeUnits: 10,
      volumeLoggedDates: { [todayStr]: 10 },
      comments: [
        {
          id: `c-${Date.now()}`,
          author: 'hermes',
          authorName: 'Hermes Agent',
          avatar: '🤖',
          text: 'New card created! Ask me anytime to format descriptions or generate steps.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isAi: true,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCards((prev) => [newCard, ...prev]);
    setSelectedCardId(newCard.id);
  };

  const handleCreateWorkspace = (name: string, description: string) => {
    const newWs: Workspace = {
      id: `ws-${Date.now()}`,
      name,
      description,
      icon: 'Layers',
      badgeColor: 'bg-stone-500/10 text-stone-600 border-stone-500/20',
    };

    setWorkspaces((prev) => [...prev, newWs]);
    setActiveWorkspaceId(newWs.id);
    setIsWorkspaceModalOpen(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#FDFDFD] dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 select-none">
      {/* Floating Headerless Navigation */}
      <Navigation
        currentView={currentView}
        onSelectView={setCurrentView}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={setActiveWorkspaceId}
        onOpenWorkspaceModal={() => setIsWorkspaceModalOpen(true)}
        onQuickAddCard={() => handleAddCard()}
        cardCount={currentWorkspaceCards.length}
      />

      {/* Main Immersive Screen View */}
      <main className="w-full h-full">
        {currentView === 'idea' && (
          <IdeaView
            cards={currentWorkspaceCards}
            onCardClick={(card) => setSelectedCardId(card.id)}
            onUpdateCardPosition={handleUpdateCardPosition}
            onAddCard={(x, y) => handleAddCard(x, y)}
          />
        )}

        {currentView === 'kanban' && (
          <KanbanView
            cards={currentWorkspaceCards}
            onCardClick={(card) => setSelectedCardId(card.id)}
            onUpdateCardStatus={handleUpdateCardStatus}
            onAddCardInColumn={(status) => handleAddCard(undefined, undefined, status)}
          />
        )}

        {currentView === 'gantt' && (
          <GanttView
            cards={currentWorkspaceCards}
            onCardClick={(card) => setSelectedCardId(card.id)}
            onAddCard={() => handleAddCard()}
          />
        )}

        {currentView === 'calendar' && (
          <CalendarView
            cards={currentWorkspaceCards}
            onCardClick={(card) => setSelectedCardId(card.id)}
            onAddCardOnDate={(dateStr) => handleAddCard(undefined, undefined, 'todo', dateStr)}
          />
        )}

        {currentView === 'volume' && (
          <VolumeLogView
            cards={currentWorkspaceCards}
            onCardClick={(card) => setSelectedCardId(card.id)}
            onUpdateCardVolume={handleUpdateCardVolume}
          />
        )}
      </main>

      {/* Expanded Card Drawer (Slide Over Panel) */}
      <CardDrawer
        card={activeCard}
        onClose={() => setSelectedCardId(null)}
        onUpdateCard={handleUpdateCard}
        onDeleteCard={handleDeleteCard}
        workspaceName={activeWorkspace?.name || 'Workspace'}
      />

      {/* Workspace Management Modal */}
      <WorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={setActiveWorkspaceId}
        onCreateWorkspace={handleCreateWorkspace}
      />
    </div>
  );
}

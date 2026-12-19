import React, { useState, useEffect } from 'react';
import type { AreaCategory, CaptureItem, LifeArea } from '../../types/diary';
import type { StateConfig } from '../../types/state';
import { loadStateConfig, addStateCheckin } from '../../services/stateStorage';
import {
  X,
  Feather,
  Zap,
  Brain,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCapture: (item: Omit<CaptureItem, 'id' | 'createdAt' | 'processed'>) => void;
  areas: LifeArea[];
  onCreateNote?: (title: string, content: string) => void;
  onStateLogged?: () => void;
}

export type QuickCaptureTab = 'state' | 'capture' | 'note';

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onSaveCapture,
  areas,
  onCreateNote,
  onStateLogged,
}) => {
  const { tr, trDynamic } = useI18n();
  const [activeTab, setActiveTab] = useState<QuickCaptureTab>('state');

  // Capture State
  const [text, setText] = useState('');
  const [category, setCategory] = useState<AreaCategory | 'unclassified'>('unclassified');
  const [areaId, setAreaId] = useState<string>('');
  const [notes, setNotes] = useState('');

  // State Check-in State
  const [stateConfig, setStateConfig] = useState<StateConfig>(loadStateConfig);
  const [selectedStateIds, setSelectedStateIds] = useState<string[]>([]);
  const [quickEnergy, setQuickEnergy] = useState<number>(6);
  const [quickNoise, setQuickNoise] = useState<number>(4);
  const [quickNote, setQuickNote] = useState<string>('');
  const [stateSavedNotice, setStateSavedNotice] = useState<boolean>(false);

  // Note State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStateConfig(loadStateConfig());
      setText('');
      setCategory('unclassified');
      setAreaId('');
      setNotes('');
      setSelectedStateIds([]);
      setQuickEnergy(6);
      setQuickNoise(4);
      setQuickNote('');
      setStateSavedNotice(false);
      setNoteTitle('');
      setNoteContent('');
    }
  }, [isOpen]);

  // Global ESC shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Submit Thought Capture
  const handleCaptureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSaveCapture({
      text: text.trim(),
      category,
      areaId: areaId || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const handleStateToggle = (stateId: string) => {
    setSelectedStateIds((prev) =>
      prev.includes(stateId) ? prev.filter((id) => id !== stateId) : [...prev, stateId]
    );
  };

  // Submit Quick State Check-in (10-30 second fast flow)
  const handleStateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStateIds.length === 0) return;

    addStateCheckin({
      stateIds: selectedStateIds,
      stateId: selectedStateIds[0],
      energy: quickEnergy,
      mentalNoise: quickNoise,
      needs: [],
      context: quickNote.trim()
        ? {
            whatAreYouDoing: quickNote.trim(),
          }
        : undefined,
    });

    if (onStateLogged) onStateLogged();
    setStateSavedNotice(true);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  // Submit Quick Note
  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;

    if (onCreateNote) {
      onCreateNote(noteTitle.trim() || tr('Untitled Note'), noteContent);
    }
    onClose();
  };

  const filteredAreas = areas.filter(
    (a) => category === 'unclassified' || a.category === category
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl sm:max-w-3xl bg-white text-black rounded-[28px] sm:rounded-[32px] shadow-2xl border border-neutral-300 p-6 sm:p-8 space-y-5"
      >
        {/* Header & Mode Switcher */}
        <div className="flex items-center justify-between border-b border-neutral-300 pb-4">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setActiveTab('state')}
              className={`flex items-center space-x-2 py-2 px-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'state'
                  ? 'bg-[#b85d2b] text-white shadow-xs'
                  : 'bg-[#f4f4f6] border border-neutral-300 text-black hover:bg-neutral-200'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{tr('State (10s)')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('capture')}
              className={`flex items-center space-x-2 py-2 px-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'capture'
                  ? 'bg-[#b85d2b] text-white shadow-xs'
                  : 'bg-[#f4f4f6] border border-neutral-300 text-black hover:bg-neutral-200'
              }`}
            >
              <Feather className="w-4 h-4" />
              <span>{tr('Thought Capture')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('note')}
              className={`flex items-center space-x-2 py-2 px-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'note'
                  ? 'bg-[#b85d2b] text-white shadow-xs'
                  : 'bg-[#f4f4f6] border border-neutral-300 text-black hover:bg-neutral-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{tr('New Note')}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TAB 1: QUICK STATE (ULTRA FAST 10s ENTRY) */}
        {activeTab === 'state' && (
          <form onSubmit={handleStateSubmit} className="space-y-5 animate-in fade-in duration-100">
            {stateSavedNotice ? (
              <div className="py-12 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
                <h4 className="font-extrabold text-xl text-black">
                  {tr('State saved.')}
                </h4>
                <p className="text-xs text-neutral-600 font-mono">{tr('Snapshot recorded.')}</p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-mono font-bold uppercase text-[#b85d2b]">
                      {tr('How are you right now?')}
                    </label>
                    <span className="text-xs font-mono text-neutral-600">
                      {selectedStateIds.length > 0 ? tr('{n} selected', { n: selectedStateIds.length }) : tr('Select one or more')}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {stateConfig.states
                      .filter((s) => !s.isArchived)
                      .slice(0, 8)
                      .map((state) => {
                        const isSelected = selectedStateIds.includes(state.id);
                        return (
                          <button
                            key={state.id}
                            type="button"
                            onClick={() => handleStateToggle(state.id)}
                            className={`p-2.5 sm:p-3 rounded-2xl border text-center transition-all ${
                              isSelected
                                ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                                : 'bg-[#f4f4f6] text-black border-neutral-300 hover:bg-neutral-200'
                            }`}
                          >
                            <span className="text-xl sm:text-2xl block">{state.emoji}</span>
                            <span className="font-bold text-xs truncate block mt-0.5">
                              {trDynamic(state.name)}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Fast Energy & Noise Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5 p-3 rounded-2xl bg-[#f4f4f6] border border-neutral-300">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-black flex items-center space-x-1">
                        <Zap className="w-3.5 h-3.5 text-[#b85d2b]" />
                        <span>{tr('Energy')}: {quickEnergy}/10</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={quickEnergy}
                      onChange={(e) => setQuickEnergy(Number(e.target.value))}
                      className="w-full accent-[#b85d2b] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5 p-3 rounded-2xl bg-[#f4f4f6] border border-neutral-300">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-black flex items-center space-x-1">
                        <Brain className="w-3.5 h-3.5 text-black" />
                        <span>{tr('Mental Noise')}: {quickNoise}/10</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={quickNoise}
                      onChange={(e) => setQuickNoise(Number(e.target.value))}
                      className="w-full accent-black cursor-pointer"
                    />
                  </div>
                </div>

                {/* Optional 1-line note */}
                <input
                  type="text"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder={tr('Optional: What are you doing right now?')}
                  className="w-full py-2.5 px-4 text-xs sm:text-sm rounded-xl bg-[#f4f4f6] border border-neutral-300 outline-none text-black placeholder:text-neutral-500"
                />

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={selectedStateIds.length === 0}
                  className="w-full py-3.5 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] text-white font-extrabold text-sm sm:text-base transition-all disabled:opacity-40 cursor-pointer shadow-md"
                >
                  {tr('Record Snapshot')} {selectedStateIds.length > 0 ? `(${selectedStateIds.length})` : ''}
                </button>
              </>
            )}
          </form>
        )}

        {/* TAB 2: THOUGHT CAPTURE */}
        {activeTab === 'capture' && (
          <form onSubmit={handleCaptureSubmit} className="space-y-5 animate-in fade-in duration-100">
            <div>
              <textarea
                autoFocus
                rows={3}
                placeholder={tr('What is occupying your mind? Get it out of your head...')}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleCaptureSubmit(e);
                  }
                }}
                className="w-full p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-base text-black placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none leading-relaxed"
              />
            </div>

            {/* Optional Classification */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-[#b85d2b] uppercase tracking-wider block">
                {tr('Classification')}
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'unclassified', label: tr('Unclassified') },
                  { id: 'pillar', label: `🏛️ ${tr('Pillar')}` },
                  { id: 'project', label: `🚀 ${tr('Project')}` },
                  { id: 'experiment', label: `🧪 ${tr('Experiment')}` },
                  { id: 'incubation', label: `💡 ${tr('Incubation')}` },
                  { id: 'maintenance', label: `🛠️ ${tr('Maintenance')}` },
                ].map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.id as any);
                        setAreaId('');
                      }}
                      className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-[#b85d2b] text-white shadow-xs'
                          : 'bg-[#f4f4f6] border border-neutral-300 text-black hover:bg-neutral-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Linked Area */}
            {category !== 'unclassified' && filteredAreas.length > 0 && (
              <div className="space-y-1">
                <label className="text-xs font-mono font-bold text-[#b85d2b] uppercase tracking-wider block">
                  {tr('Link to Area')}
                </label>
                <select
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className="w-full py-2 px-3 text-xs bg-[#f4f4f6] border border-neutral-300 rounded-xl text-black outline-none font-semibold"
                >
                  <option value="">{tr('-- No specific area --')}</option>
                  {filteredAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.icon} {trDynamic(a.name)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={!text.trim()}
              className="w-full py-3.5 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] text-white font-extrabold text-sm sm:text-base transition-all disabled:opacity-40 cursor-pointer shadow-md"
            >
              {tr('Capture Thought')}
            </button>
          </form>
        )}

        {/* TAB 3: QUICK NOTE */}
        {activeTab === 'note' && (
          <form onSubmit={handleNoteSubmit} className="space-y-4 animate-in fade-in duration-100">
            <div>
              <input
                type="text"
                autoFocus
                placeholder={tr('Note Title...')}
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full py-2.5 px-4 text-base font-bold rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none text-black placeholder:text-neutral-500"
              />
            </div>
            <div>
              <textarea
                rows={5}
                placeholder={tr('Write your note in markdown or plain text...')}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                className="w-full p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none text-sm text-black placeholder:text-neutral-500 resize-none leading-relaxed"
              />
            </div>
            <button
              type="submit"
              disabled={!noteTitle.trim() && !noteContent.trim()}
              className="w-full py-3.5 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] text-white font-extrabold text-sm sm:text-base transition-all disabled:opacity-40 cursor-pointer shadow-md"
            >
              {tr('Create Note')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

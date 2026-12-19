import React, { useState } from 'react';
import type { StateConfig, StateOption, NeedOption } from '../../types/state';
import {
  saveStateConfig,
} from '../../services/stateStorage';
import { DEFAULT_STATE_CONFIG } from '../../services/stateDefaults';
import {
  Settings,
  Plus,
  Trash2,
  Archive,
  ArrowUp,
  ArrowDown,
  Edit2,
  Check,
  X,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface StateConfigViewProps {
  config: StateConfig;
  onConfigUpdated: (newConfig: StateConfig) => void;
}

export const StateConfigView: React.FC<StateConfigViewProps> = ({
  config,
  onConfigUpdated,
}) => {
  const { tr, trDynamic } = useI18n();
  const [activeTab, setActiveTab] = useState<'states' | 'needs'>('states');

  // New State form state
  const [newStateName, setNewStateName] = useState('');
  const [newStateEmoji, setNewStateEmoji] = useState('✨');
  const [newStateDesc, setNewStateDesc] = useState('');

  // Editing State
  const [editingStateId, setEditingStateId] = useState<string | null>(null);
  const [editStateName, setEditStateName] = useState('');
  const [editStateEmoji, setEditStateEmoji] = useState('');
  const [editStateDesc, setEditStateDesc] = useState('');

  // New Need form state
  const [newNeedName, setNewNeedName] = useState('');
  const [newNeedEmoji, setNewNeedEmoji] = useState('💡');

  // Editing Need
  const [editingNeedId, setEditingNeedId] = useState<string | null>(null);
  const [editNeedName, setEditNeedName] = useState('');
  const [editNeedEmoji, setEditNeedEmoji] = useState('');

  // ================= STATE HANDLERS =================
  const handleAddState = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStateName.trim()) return;

    const newState: StateOption = {
      id: `state-${Date.now()}`,
      name: newStateName.trim(),
      emoji: newStateEmoji.trim() || '✨',
      description: newStateDesc.trim() || undefined,
      isArchived: false,
      order: config.states.length + 1,
    };

    const updatedConfig: StateConfig = {
      ...config,
      states: [...config.states, newState],
    };

    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
    setNewStateName('');
    setNewStateEmoji('✨');
    setNewStateDesc('');
  };

  const handleStartEditState = (state: StateOption) => {
    setEditingStateId(state.id);
    setEditStateName(state.name);
    setEditStateEmoji(state.emoji);
    setEditStateDesc(state.description || '');
  };

  const handleSaveEditState = (stateId: string) => {
    if (!editStateName.trim()) return;
    const updatedStates = config.states.map((s) => {
      if (s.id === stateId) {
        return {
          ...s,
          name: editStateName.trim(),
          emoji: editStateEmoji.trim() || '✨',
          description: editStateDesc.trim() || undefined,
        };
      }
      return s;
    });

    const updatedConfig: StateConfig = { ...config, states: updatedStates };
    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
    setEditingStateId(null);
  };

  const handleToggleArchiveState = (stateId: string) => {
    const updatedStates = config.states.map((s) =>
      s.id === stateId ? { ...s, isArchived: !s.isArchived } : s
    );
    const updatedConfig: StateConfig = { ...config, states: updatedStates };
    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
  };

  const handleDeleteState = (stateId: string) => {
    if (window.confirm(tr('Are you sure you want to permanently delete this state?'))) {
      const updatedStates = config.states.filter((s) => s.id !== stateId);
      const updatedConfig: StateConfig = { ...config, states: updatedStates };
      saveStateConfig(updatedConfig);
      onConfigUpdated(updatedConfig);
    }
  };

  const handleMoveState = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= config.states.length) return;

    const newStates = [...config.states];
    const [moved] = newStates.splice(index, 1);
    newStates.splice(targetIndex, 0, moved);

    const reordered = newStates.map((s, idx) => ({ ...s, order: idx + 1 }));
    const updatedConfig: StateConfig = { ...config, states: reordered };
    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
  };

  // ================= NEED HANDLERS =================
  const handleAddNeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNeedName.trim()) return;

    const newNeed: NeedOption = {
      id: `need-${Date.now()}`,
      name: newNeedName.trim(),
      emoji: newNeedEmoji.trim() || undefined,
      isArchived: false,
      order: config.needs.length + 1,
    };

    const updatedConfig: StateConfig = {
      ...config,
      needs: [...config.needs, newNeed],
    };

    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
    setNewNeedName('');
    setNewNeedEmoji('💡');
  };

  const handleStartEditNeed = (need: NeedOption) => {
    setEditingNeedId(need.id);
    setEditNeedName(need.name);
    setEditNeedEmoji(need.emoji || '💡');
  };

  const handleSaveEditNeed = (needId: string) => {
    if (!editNeedName.trim()) return;
    const updatedNeeds = config.needs.map((n) => {
      if (n.id === needId) {
        return {
          ...n,
          name: editNeedName.trim(),
          emoji: editNeedEmoji.trim() || undefined,
        };
      }
      return n;
    });

    const updatedConfig: StateConfig = { ...config, needs: updatedNeeds };
    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
    setEditingNeedId(null);
  };

  const handleToggleArchiveNeed = (needId: string) => {
    const updatedNeeds = config.needs.map((n) =>
      n.id === needId ? { ...n, isArchived: !n.isArchived } : n
    );
    const updatedConfig: StateConfig = { ...config, needs: updatedNeeds };
    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
  };

  const handleDeleteNeed = (needId: string) => {
    if (window.confirm(tr('Are you sure you want to permanently delete this need?'))) {
      const updatedNeeds = config.needs.filter((n) => n.id !== needId);
      const updatedConfig: StateConfig = { ...config, needs: updatedNeeds };
      saveStateConfig(updatedConfig);
      onConfigUpdated(updatedConfig);
    }
  };

  const handleMoveNeed = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= config.needs.length) return;

    const newNeeds = [...config.needs];
    const [moved] = newNeeds.splice(index, 1);
    newNeeds.splice(targetIndex, 0, moved);

    const reordered = newNeeds.map((n, idx) => ({ ...n, order: idx + 1 }));
    const updatedConfig: StateConfig = { ...config, needs: reordered };
    saveStateConfig(updatedConfig);
    onConfigUpdated(updatedConfig);
  };

  const handleResetToDefaults = () => {
    if (
      window.confirm(
        tr('Reset all states and needs to system defaults? Your logged check-ins will remain intact.')
      )
    ) {
      saveStateConfig(DEFAULT_STATE_CONFIG);
      onConfigUpdated(DEFAULT_STATE_CONFIG);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-300">
        <div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#b85d2b]">
            {tr('System Adaptability')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight mt-0.5">
            {tr('Configure States & Needs')}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1 font-mono italic">
            {tr('"The journal should adapt to my life. My life should not have to adapt to the journal."')}
          </p>
        </div>

        <button
          onClick={handleResetToDefaults}
          className="px-3.5 py-2 text-xs font-semibold rounded-2xl bg-white text-black hover:bg-neutral-100 border border-neutral-300 shadow-xs transition-colors flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#b85d2b]" />
          <span>{tr('Reset Defaults')}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-neutral-300">
        <button
          onClick={() => setActiveTab('states')}
          className={`pb-3 px-4 font-bold text-sm sm:text-base border-b-2 transition-colors ${
            activeTab === 'states'
              ? 'border-[#b85d2b] text-black'
              : 'border-transparent text-neutral-500 hover:text-black'
          }`}
        >
          {tr('States ({n})', { n: config.states.length })}
        </button>
        <button
          onClick={() => setActiveTab('needs')}
          className={`pb-3 px-4 font-bold text-sm sm:text-base border-b-2 transition-colors ${
            activeTab === 'needs'
              ? 'border-[#b85d2b] text-black'
              : 'border-transparent text-neutral-500 hover:text-black'
          }`}
        >
          {tr('Needs ({n})', { n: config.needs.length })}
        </button>
      </div>

      {/* STATES TAB */}
      {activeTab === 'states' && (
        <div className="space-y-6">
          {/* Add State Card */}
          <div className="p-6 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4">
            <h3 className="font-extrabold text-base text-black">
              {tr('Add New Primary State')}
            </h3>

            <form onSubmit={handleAddState} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-neutral-600 block mb-1">
                    {tr('Emoji / Icon')}
                  </label>
                  <input
                    type="text"
                    value={newStateEmoji}
                    onChange={(e) => setNewStateEmoji(e.target.value)}
                    placeholder="🌊"
                    className="w-full text-center py-2.5 px-3 text-xl rounded-xl bg-white border border-neutral-300 outline-none text-black"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="text-xs font-bold uppercase text-neutral-600 block mb-1">
                    {tr('State Name')}
                  </label>
                  <input
                    type="text"
                    value={newStateName}
                    onChange={(e) => setNewStateName(e.target.value)}
                    placeholder={tr('e.g. Creative, Frustrated, Grounded')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none text-black"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="text-xs font-bold uppercase text-neutral-600 block mb-1">
                    {tr('Short Description (Optional)')}
                  </label>
                  <input
                    type="text"
                    value={newStateDesc}
                    onChange={(e) => setNewStateDesc(e.target.value)}
                    placeholder={tr('e.g. Flow state, energized insight')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none text-black"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newStateName.trim()}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#b85d2b] hover:bg-[#a24f22] text-white disabled:opacity-40 transition-opacity flex items-center space-x-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tr('Add State')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* List of States */}
          <div className="space-y-2.5">
            {config.states.map((state, index) => {
              const isEditing = editingStateId === state.id;

              return (
                <div
                  key={state.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    state.isArchived
                      ? 'bg-neutral-100 border-neutral-300 opacity-60 text-neutral-600'
                      : 'bg-white border-neutral-300 text-black shadow-xs'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={editStateEmoji}
                        onChange={(e) => setEditStateEmoji(e.target.value)}
                        className="sm:col-span-2 text-center py-1.5 px-2 text-lg rounded-lg bg-white border border-neutral-300 text-black"
                      />
                      <input
                        type="text"
                        value={editStateName}
                        onChange={(e) => setEditStateName(e.target.value)}
                        className="sm:col-span-4 py-1.5 px-3 text-sm rounded-lg bg-white border border-neutral-300 font-bold text-black"
                      />
                      <input
                        type="text"
                        value={editStateDesc}
                        onChange={(e) => setEditStateDesc(e.target.value)}
                        placeholder={tr('Description')}
                        className="sm:col-span-6 py-1.5 px-3 text-sm rounded-lg bg-white border border-neutral-300 text-xs text-black"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3.5">
                      <span className="text-2xl select-none">{state.emoji}</span>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-sm sm:text-base text-black">
                            {trDynamic(state.name)}
                          </span>
                          {state.isArchived && (
                            <span className="text-xs px-2 py-0.5 rounded-md bg-white border border-neutral-300 text-neutral-600 font-medium">
                              {tr('Archived')}
                            </span>
                          )}
                        </div>
                        {state.description && (
                          <p className="text-xs text-neutral-600 mt-0.5">
                            {trDynamic(state.description)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center space-x-1.5 self-end sm:self-center">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => handleSaveEditState(state.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                          title={tr('Save')}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingStateId(null)}
                          className="p-1.5 rounded-lg bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                          title={tr('Cancel')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleMoveState(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-black disabled:opacity-20"
                          title={tr('Move up')}
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMoveState(index, 'down')}
                          disabled={index === config.states.length - 1}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-black disabled:opacity-20"
                          title={tr('Move down')}
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStartEditState(state)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-black"
                          title={tr('Edit')}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleArchiveState(state.id)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-[#b85d2b]"
                          title={state.isArchived ? tr('Unarchive') : tr('Archive')}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteState(state.id)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-red-600"
                          title={tr('Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* NEEDS TAB */}
      {activeTab === 'needs' && (
        <div className="space-y-6">
          {/* Add Need Card */}
          <div className="p-6 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4">
            <h3 className="font-extrabold text-base text-black">
              {tr('Add New Need Option')}
            </h3>

            <form onSubmit={handleAddNeed} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-neutral-600 block mb-1">
                    {tr('Emoji / Icon')}
                  </label>
                  <input
                    type="text"
                    value={newNeedEmoji}
                    onChange={(e) => setNewNeedEmoji(e.target.value)}
                    placeholder="💡"
                    className="w-full text-center py-2.5 px-3 text-xl rounded-xl bg-[#f4f4f6] border border-neutral-300 outline-none text-black"
                  />
                </div>

                <div className="sm:col-span-10">
                  <label className="text-xs font-bold uppercase text-neutral-600 block mb-1">
                    {tr('Need Description')}
                  </label>
                  <input
                    type="text"
                    value={newNeedName}
                    onChange={(e) => setNewNeedName(e.target.value)}
                    placeholder={tr('e.g. Go for a walk, Drink water, Power nap')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-[#f4f4f6] border border-neutral-300 outline-none text-black"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNeedName.trim()}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#b85d2b] hover:bg-[#a24f22] text-white disabled:opacity-40 transition-opacity flex items-center space-x-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tr('Add Need')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* List of Needs */}
          <div className="space-y-2.5">
            {config.needs.map((need, index) => {
              const isEditing = editingNeedId === need.id;

              return (
                <div
                  key={need.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    need.isArchived
                      ? 'bg-neutral-100 border-neutral-300 opacity-60 text-neutral-600'
                      : 'bg-white border-neutral-300 text-black shadow-xs'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={editNeedEmoji}
                        onChange={(e) => setEditNeedEmoji(e.target.value)}
                        className="sm:col-span-2 text-center py-1.5 px-2 text-lg rounded-lg bg-white border border-neutral-300 text-black"
                      />
                      <input
                        type="text"
                        value={editNeedName}
                        onChange={(e) => setEditNeedName(e.target.value)}
                        className="sm:col-span-10 py-1.5 px-3 text-sm rounded-lg bg-white border border-neutral-300 font-bold text-black"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3.5">
                      {need.emoji && (
                        <span className="text-xl select-none">{need.emoji}</span>
                      )}
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-sm sm:text-base text-black">
                          {trDynamic(need.name)}
                        </span>
                        {need.isArchived && (
                          <span className="text-xs px-2 py-0.5 rounded-md bg-white border border-neutral-300 text-neutral-600 font-medium">
                            {tr('Archived')}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center space-x-1.5 self-end sm:self-center">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => handleSaveEditNeed(need.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                          title={tr('Save')}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingNeedId(null)}
                          className="p-1.5 rounded-lg bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                          title={tr('Cancel')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleMoveNeed(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-black disabled:opacity-20"
                          title={tr('Move up')}
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMoveNeed(index, 'down')}
                          disabled={index === config.needs.length - 1}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-black disabled:opacity-20"
                          title={tr('Move down')}
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStartEditNeed(need)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-black"
                          title={tr('Edit')}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleArchiveNeed(need.id)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-[#b85d2b]"
                          title={need.isArchived ? tr('Unarchive') : tr('Archive')}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteNeed(need.id)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-red-600"
                          title={tr('Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

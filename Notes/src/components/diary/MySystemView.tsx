import React, { useState } from 'react';
import type {
  SystemConfig,
  LifeArea,
  MetricConfig,
  AreaCategory,
  TrackingMethod,
  CheckinTime,
  ExperimentStatus,
} from '../../types/diary';
import {
  Plus,
  Trash2,
  Edit2,
  X,
} from 'lucide-react';

interface MySystemViewProps {
  systemConfig: SystemConfig;
  onUpdateSystemConfig: (updated: SystemConfig) => void;
}

export const MySystemView: React.FC<MySystemViewProps> = ({
  systemConfig,
  onUpdateSystemConfig,
}) => {
  const [activeTab, setActiveTab] = useState<'areas' | 'metrics'>('areas');
  const [selectedCategory, setSelectedCategory] = useState<AreaCategory | 'all'>('all');

  // Modals state
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<LifeArea | null>(null);

  const [isMetricModalOpen, setIsMetricModalOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState<MetricConfig | null>(null);

  // Area Form State
  const [areaForm, setAreaForm] = useState<{
    name: string;
    category: AreaCategory;
    icon: string;
    description: string;
    hypothesis: string;
    reviewDate: string;
    customPrompt: string;
    status: any;
  }>({
    name: '',
    category: 'pillar',
    icon: '📌',
    description: '',
    hypothesis: '',
    reviewDate: '',
    customPrompt: '',
    status: 'active',
  });

  // Metric Form State
  const [metricForm, setMetricForm] = useState<{
    name: string;
    icon: string;
    category: AreaCategory;
    areaId: string;
    trackingMethod: TrackingMethod;
    unit: string;
    askDuring: CheckinTime;
    active: boolean;
    description: string;
  }>({
    name: '',
    icon: '⚡',
    category: 'pillar',
    areaId: '',
    trackingMethod: 'scale_1_10',
    unit: '',
    askDuring: 'evening',
    active: true,
    description: '',
  });

  // Open Area Modal for Create/Edit
  const handleOpenAreaModal = (area?: LifeArea) => {
    if (area) {
      setEditingArea(area);
      setAreaForm({
        name: area.name,
        category: area.category,
        icon: area.icon || '📌',
        description: area.description || '',
        hypothesis: area.hypothesis || '',
        reviewDate: area.reviewDate || '',
        customPrompt: area.customPrompt || '',
        status: area.status,
      });
    } else {
      setEditingArea(null);
      setAreaForm({
        name: '',
        category: selectedCategory === 'all' ? 'pillar' : selectedCategory,
        icon: '📌',
        description: '',
        hypothesis: '',
        reviewDate: '',
        customPrompt: '',
        status: 'active',
      });
    }
    setIsAreaModalOpen(true);
  };

  // Save Area
  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaForm.name.trim()) return;

    if (editingArea) {
      const updatedAreas = systemConfig.areas.map((a) =>
        a.id === editingArea.id
          ? {
              ...a,
              name: areaForm.name.trim(),
              category: areaForm.category,
              icon: areaForm.icon || '📌',
              description: areaForm.description || undefined,
              hypothesis: areaForm.hypothesis || undefined,
              reviewDate: areaForm.reviewDate || undefined,
              customPrompt: areaForm.customPrompt || undefined,
              status: areaForm.status,
            }
          : a
      );
      onUpdateSystemConfig({ ...systemConfig, areas: updatedAreas });
    } else {
      const newArea: LifeArea = {
        id: `area-${Date.now()}`,
        name: areaForm.name.trim(),
        category: areaForm.category,
        icon: areaForm.icon || '📌',
        description: areaForm.description || undefined,
        hypothesis: areaForm.hypothesis || undefined,
        reviewDate: areaForm.reviewDate || undefined,
        customPrompt: areaForm.customPrompt || undefined,
        status: areaForm.category === 'experiment' ? 'testing' : 'active',
        startDate: new Date().toISOString().slice(0, 10),
        isArchived: false,
      };
      onUpdateSystemConfig({ ...systemConfig, areas: [...systemConfig.areas, newArea] });
    }
    setIsAreaModalOpen(false);
  };

  // Delete Area
  const handleDeleteArea = (areaId: string) => {
    if (confirm('Delete this area? Historical journal entries will remain intact.')) {
      const updatedAreas = systemConfig.areas.filter((a) => a.id !== areaId);
      onUpdateSystemConfig({ ...systemConfig, areas: updatedAreas });
    }
  };

  // Open Metric Modal for Create/Edit
  const handleOpenMetricModal = (metric?: MetricConfig) => {
    if (metric) {
      setEditingMetric(metric);
      setMetricForm({
        name: metric.name,
        icon: metric.icon || '⚡',
        category: metric.category,
        areaId: metric.areaId || '',
        trackingMethod: metric.trackingMethod,
        unit: metric.unit || '',
        askDuring: metric.askDuring,
        active: metric.active,
        description: metric.description || '',
      });
    } else {
      setEditingMetric(null);
      setMetricForm({
        name: '',
        icon: '⚡',
        category: 'pillar',
        areaId: '',
        trackingMethod: 'scale_1_10',
        unit: '',
        askDuring: 'evening',
        active: true,
        description: '',
      });
    }
    setIsMetricModalOpen(true);
  };

  // Save Metric
  const handleSaveMetric = (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricForm.name.trim()) return;

    if (editingMetric) {
      const updatedMetrics = systemConfig.metrics.map((m) =>
        m.id === editingMetric.id
          ? {
              ...m,
              name: metricForm.name.trim(),
              icon: metricForm.icon || '⚡',
              category: metricForm.category,
              areaId: metricForm.areaId || undefined,
              trackingMethod: metricForm.trackingMethod,
              unit: metricForm.unit || undefined,
              askDuring: metricForm.askDuring,
              active: metricForm.active,
              description: metricForm.description || undefined,
            }
          : m
      );
      onUpdateSystemConfig({ ...systemConfig, metrics: updatedMetrics });
    } else {
      const newMetric: MetricConfig = {
        id: `metric-${Date.now()}`,
        name: metricForm.name.trim(),
        icon: metricForm.icon || '⚡',
        category: metricForm.category,
        areaId: metricForm.areaId || undefined,
        trackingMethod: metricForm.trackingMethod,
        unit: metricForm.unit || undefined,
        frequency: 'daily',
        askDuring: metricForm.askDuring,
        active: metricForm.active,
        startDate: new Date().toISOString().slice(0, 10),
        description: metricForm.description || undefined,
      };
      onUpdateSystemConfig({ ...systemConfig, metrics: [...systemConfig.metrics, newMetric] });
    }
    setIsMetricModalOpen(false);
  };

  // Delete Metric
  const handleDeleteMetric = (metricId: string) => {
    if (confirm('Delete this metric? Historical recordings will remain intact.')) {
      const updatedMetrics = systemConfig.metrics.filter((m) => m.id !== metricId);
      onUpdateSystemConfig({ ...systemConfig, metrics: updatedMetrics });
    }
  };

  // Toggle Metric Active
  const handleToggleMetricActive = (metricId: string) => {
    const updatedMetrics = systemConfig.metrics.map((m) =>
      m.id === metricId ? { ...m, active: !m.active } : m
    );
    onUpdateSystemConfig({ ...systemConfig, metrics: updatedMetrics });
  };

  // Update Experiment Status
  const handleUpdateExperimentStatus = (areaId: string, newStatus: ExperimentStatus) => {
    const updatedAreas = systemConfig.areas.map((a) =>
      a.id === areaId ? { ...a, status: newStatus } : a
    );
    onUpdateSystemConfig({ ...systemConfig, areas: updatedAreas });
  };

  const filteredAreas = systemConfig.areas.filter(
    (a) => selectedCategory === 'all' || a.category === selectedCategory
  );

  return (
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800/80 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              Configuration Layer
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
              My System
            </h2>
            <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-1">
              Change goals, projects, experiments, and metrics without writing code.
            </p>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center p-1.5 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 border border-neutral-300/40 dark:border-neutral-700 shadow-xs">
            <button
              onClick={() => setActiveTab('areas')}
              className={`py-2 px-5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'areas'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Life Areas ({systemConfig.areas.length})
            </button>
            <button
              onClick={() => setActiveTab('metrics')}
              className={`py-2 px-5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'metrics'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Trackable Metrics ({systemConfig.metrics.length})
            </button>
          </div>
        </div>

        {/* TAB 1: LIFE AREAS & CATEGORIES */}
        {activeTab === 'areas' && (
          <div className="space-y-8">
            {/* Category Filter Pills & Add Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All Areas' },
                  { id: 'pillar', label: '🏛️ Pillars' },
                  { id: 'project', label: '🚀 Projects' },
                  { id: 'experiment', label: '🧪 Experiments' },
                  { id: 'incubation', label: '💡 Incubation' },
                  { id: 'maintenance', label: '🛠️ Maintenance' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id as any)}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      selectedCategory === c.id
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-white dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => handleOpenAreaModal()}
                className="py-2.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm transition-all shadow-sm flex items-center space-x-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Life Area</span>
              </button>
            </div>

            {/* Areas Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredAreas.map((area) => (
                <div
                  key={area.id}
                  className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{area.icon || '📌'}</span>
                      <div>
                        <h4 className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100">
                          {area.name}
                        </h4>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          {area.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleOpenAreaModal(area)}
                        className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteArea(area.id)}
                        className="p-2 rounded-xl text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {area.description && (
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {area.description}
                    </p>
                  )}

                  {/* Experiments details */}
                  {area.category === 'experiment' && (
                    <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5 text-xs sm:text-sm">
                      {area.hypothesis && (
                        <p className="text-neutral-700 dark:text-neutral-300 italic">
                          Hypothesis: "{area.hypothesis}"
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs pt-1">
                        {area.reviewDate && (
                          <span className="text-neutral-400 font-medium">
                            Review Date: <strong>{area.reviewDate}</strong>
                          </span>
                        )}
                        <select
                          value={area.status}
                          onChange={(e) =>
                            handleUpdateExperimentStatus(area.id, e.target.value as any)
                          }
                          className="py-1.5 px-3 text-xs font-bold bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none text-neutral-800 dark:text-neutral-200"
                        >
                          <option value="testing">🧪 Testing</option>
                          <option value="validated">✅ Validated</option>
                          <option value="rejected">❌ Rejected</option>
                          <option value="extended">⏳ Extended</option>
                          <option value="moved_to_project">🚀 Moved to Project</option>
                          <option value="moved_to_incubation">💡 Moved to Incubation</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Project custom prompt */}
                  {area.category === 'project' && area.customPrompt && (
                    <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-semibold">
                      Prompt: "{area.customPrompt}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: TRACKABLE METRICS */}
        {activeTab === 'metrics' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-xl text-neutral-900 dark:text-neutral-100">
                  Custom Trackables
                </h3>
                <p className="text-sm text-neutral-400 mt-0.5">
                  Telemetry generated dynamically during check-ins without code edits.
                </p>
              </div>

              <button
                onClick={() => handleOpenMetricModal()}
                className="py-2.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm transition-all shadow-sm flex items-center space-x-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Metric</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {systemConfig.metrics.map((metric) => (
                <div
                  key={metric.id}
                  className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{metric.icon || '⚡'}</span>
                      <div>
                        <h4 className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100">
                          {metric.name}
                        </h4>
                        <div className="flex items-center space-x-2 text-xs text-neutral-400 mt-0.5">
                          <span className="font-mono font-bold bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
                            {metric.trackingMethod}
                          </span>
                          <span>•</span>
                          <span className="capitalize font-medium">{metric.askDuring}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleToggleMetricActive(metric.id)}
                        className={`text-xs px-2.5 py-1 rounded-full font-bold transition-all ${
                          metric.active
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {metric.active ? 'Active' : 'Paused'}
                      </button>

                      <button
                        onClick={() => handleOpenMetricModal(metric)}
                        className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMetric(metric.id)}
                        className="p-2 rounded-xl text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {metric.description && (
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {metric.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: CREATE/EDIT LIFE AREA */}
      {isAreaModalOpen && (
        <div
          onClick={() => setIsAreaModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white dark:bg-[#1c1c1f] rounded-3xl p-7 space-y-5 shadow-2xl border border-neutral-200 dark:border-neutral-800"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <h3 className="font-extrabold text-lg text-neutral-900 dark:text-neutral-100">
                {editingArea ? 'Edit Life Area' : 'New Life Area'}
              </h3>
              <button
                onClick={() => setIsAreaModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveArea} className="space-y-4 text-sm">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1 space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Emoji</label>
                  <input
                    type="text"
                    value={areaForm.icon}
                    onChange={(e) => setAreaForm({ ...areaForm, icon: e.target.value })}
                    className="w-full py-2.5 px-3 text-center text-xl rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none"
                  />
                </div>
                <div className="col-span-3 space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Finish Front-End Course..."
                    value={areaForm.name}
                    onChange={(e) => setAreaForm({ ...areaForm, name: e.target.value })}
                    className="w-full py-2.5 px-4 text-base rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-500 text-xs">Category</label>
                <select
                  value={areaForm.category}
                  onChange={(e) =>
                    setAreaForm({ ...areaForm, category: e.target.value as any })
                  }
                  className="w-full py-2.5 px-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100 font-semibold"
                >
                  <option value="pillar">🏛️ Pillar (Permanent Foundation)</option>
                  <option value="project">🚀 Project (Temporary Goal)</option>
                  <option value="experiment">🧪 Experiment (Hypothesis to test)</option>
                  <option value="incubation">💡 Incubation (Idea without commitment)</option>
                  <option value="maintenance">🛠️ Maintenance (Routine hygiene)</option>
                </select>
              </div>

              {/* Experiment specific fields */}
              {areaForm.category === 'experiment' && (
                <div className="space-y-3 p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
                  <div className="space-y-1">
                    <label className="font-bold text-neutral-700 dark:text-neutral-300 text-xs">
                      Hypothesis (What are you testing?)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 10-minute walk after lunch lowers afternoon brain fog..."
                      value={areaForm.hypothesis}
                      onChange={(e) => setAreaForm({ ...areaForm, hypothesis: e.target.value })}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-neutral-700 dark:text-neutral-300 text-xs">
                      Review Date (Prompt for Experiment Review)
                    </label>
                    <input
                      type="date"
                      value={areaForm.reviewDate}
                      onChange={(e) => setAreaForm({ ...areaForm, reviewDate: e.target.value })}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Project specific fields */}
              {areaForm.category === 'project' && (
                <div className="space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">
                    Custom Daily Prompt (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. What did you actually learn today?"
                    value={areaForm.customPrompt}
                    onChange={(e) => setAreaForm({ ...areaForm, customPrompt: e.target.value })}
                    className="w-full py-2.5 px-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-neutral-500 text-xs">Description</label>
                <textarea
                  rows={2}
                  placeholder="Purpose, boundaries, context..."
                  value={areaForm.description}
                  onChange={(e) => setAreaForm({ ...areaForm, description: e.target.value })}
                  className="w-full p-3 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none resize-none text-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAreaModalOpen(false)}
                  className="py-2.5 px-5 rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-xs"
                >
                  Save Area
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE/EDIT METRIC */}
      {isMetricModalOpen && (
        <div
          onClick={() => setIsMetricModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white dark:bg-[#1c1c1f] rounded-3xl p-7 space-y-5 shadow-2xl border border-neutral-200 dark:border-neutral-800"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <h3 className="font-extrabold text-lg text-neutral-900 dark:text-neutral-100">
                {editingMetric ? 'Edit Metric' : 'New Metric'}
              </h3>
              <button
                onClick={() => setIsMetricModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMetric} className="space-y-4 text-sm">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1 space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Emoji</label>
                  <input
                    type="text"
                    value={metricForm.icon}
                    onChange={(e) => setMetricForm({ ...metricForm, icon: e.target.value })}
                    className="w-full py-2.5 px-3 text-center text-xl rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none"
                  />
                </div>
                <div className="col-span-3 space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Metric Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mental Noise, Exercise, Sleep..."
                    value={metricForm.name}
                    onChange={(e) => setMetricForm({ ...metricForm, name: e.target.value })}
                    className="w-full py-2.5 px-4 text-base rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Tracking Method</label>
                  <select
                    value={metricForm.trackingMethod}
                    onChange={(e) =>
                      setMetricForm({ ...metricForm, trackingMethod: e.target.value as any })
                    }
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none font-semibold"
                  >
                    <option value="scale_1_10">Scale 1 - 10</option>
                    <option value="boolean">Boolean (Yes / No)</option>
                    <option value="duration">Duration (Time)</option>
                    <option value="number">Number</option>
                    <option value="counter">Counter (+ / -)</option>
                    <option value="text">Text Note</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Ask During</label>
                  <select
                    value={metricForm.askDuring}
                    onChange={(e) =>
                      setMetricForm({ ...metricForm, askDuring: e.target.value as any })
                    }
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none font-semibold"
                  >
                    <option value="evening">Evening Journal</option>
                    <option value="morning">Morning Check-in</option>
                    <option value="both">Both Morning & Evening</option>
                    <option value="manual">Manual Only</option>
                  </select>
                </div>
              </div>

              {metricForm.trackingMethod === 'duration' && (
                <div className="space-y-1">
                  <label className="font-bold text-neutral-500 text-xs">Unit</label>
                  <input
                    type="text"
                    placeholder="e.g. hrs, mins..."
                    value={metricForm.unit}
                    onChange={(e) => setMetricForm({ ...metricForm, unit: e.target.value })}
                    className="w-full py-2.5 px-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-neutral-500 text-xs">
                  Link to Life Area (Optional)
                </label>
                <select
                  value={metricForm.areaId}
                  onChange={(e) => setMetricForm({ ...metricForm, areaId: e.target.value })}
                  className="w-full py-2.5 px-3.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none font-semibold"
                >
                  <option value="">-- Standalone Metric --</option>
                  {systemConfig.areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.icon} {a.name} ({a.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-500 text-xs">Description</label>
                <input
                  type="text"
                  placeholder="Context for what this measures..."
                  value={metricForm.description}
                  onChange={(e) =>
                    setMetricForm({ ...metricForm, description: e.target.value })
                  }
                  className="w-full py-2.5 px-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsMetricModalOpen(false)}
                  className="py-2.5 px-5 rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-xs"
                >
                  Save Metric
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

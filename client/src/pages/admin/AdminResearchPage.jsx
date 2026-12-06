import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi, publicApi } from '../../services/endpoints.js';

export function AdminResearchPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const areasQuery = useQuery({
    queryKey: ['admin-research-areas'],
    queryFn: () => publicApi.getResearchAreas({ all: 'true' }),
  });

  const [areaEditing, setAreaEditing] = useState(null);
  const [areaForm, setAreaForm] = useState({
    title: '',
    shortTitle: '',
    summary: '',
    introduction: '',
    motivation: '',
    objectivesText: '',
    methodologiesText: '',
    keywordsText: '',
    coverImageUrl: '',
    iconKey: 'activity',
    displayOrder: 0,
    isPublished: true,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-research-areas'] });
    queryClient.invalidateQueries({ queryKey: ['research-areas'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
  };

  const saveAreaMut = useMutation({
    mutationFn: (payload) =>
      areaEditing === 'new'
        ? adminApi.createResearchArea(payload)
        : adminApi.updateResearchArea(areaEditing, payload),
    onSuccess: () => {
      invalidate();
      setAreaEditing(null);
      notify('Research theme saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delAreaMut = useMutation({
    mutationFn: adminApi.deleteResearchArea,
    onSuccess: () => {
      invalidate();
      notify('Research theme deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (areasQuery.isLoading) return <PageSkeleton />;
  const areas = areasQuery.data || [];

  return (
    <div className="space-y-6">
      <PageMeta title="Research Themes Management" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
            Research Themes Management
          </h1>
          <p className="text-sm text-slate-600">
            Manage the unified Research &amp; Projects categories (HAR, ECG, BCI, Tiny Object Detection, etc.).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAreaForm({
              title: '',
              shortTitle: '',
              summary: '',
              introduction: '',
              motivation: '',
              objectivesText: '',
              methodologiesText: '',
              keywordsText: '',
              coverImageUrl: '',
              iconKey: 'activity',
              displayOrder: areas.length + 1,
              isPublished: true,
            });
            setAreaEditing('new');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Research Theme
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {areas.map((a) => (
          <div
            key={a._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-bold uppercase text-[#2f7d12]">{a.shortTitle}</span>
                <span>{a.isPublished ? 'Published' : 'Draft'}</span>
              </div>
              <h2 className="font-bold text-lg mt-1">{a.title}</h2>
              <p className="text-sm text-slate-600 mt-1 line-clamp-2">{a.summary}</p>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setAreaForm({
                    ...a,
                    objectivesText: (a.objectives || []).join('\n'),
                    methodologiesText: (a.methodologies || []).join('\n'),
                    keywordsText: (a.keywords || []).join(', '),
                  });
                  setAreaEditing(a._id);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete "${a.title}"?`)) delAreaMut.mutate(a._id);
                }}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {areaEditing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveAreaMut.mutate({
                title: areaForm.title,
                shortTitle: areaForm.shortTitle || areaForm.title,
                summary: areaForm.summary,
                introduction: areaForm.introduction,
                motivation: areaForm.motivation,
                objectives: String(areaForm.objectivesText || '')
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
                methodologies: String(areaForm.methodologiesText || '')
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
                keywords: String(areaForm.keywordsText || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                coverImageUrl: areaForm.coverImageUrl || '',
                iconKey: areaForm.iconKey,
                displayOrder: Number(areaForm.displayOrder) || 0,
                isPublished: Boolean(areaForm.isPublished),
              });
            }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0b2a5e]">
                {areaEditing === 'new' ? 'Add Research Theme' : 'Edit Research Theme'}
              </h3>
              <button type="button" onClick={() => setAreaEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Title *"
                  value={areaForm.title}
                  onChange={(e) => setAreaForm({ ...areaForm, title: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  required
                  placeholder="Short Title *"
                  value={areaForm.shortTitle}
                  onChange={(e) => setAreaForm({ ...areaForm, shortTitle: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Summary *"
                value={areaForm.summary}
                onChange={(e) => setAreaForm({ ...areaForm, summary: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Introduction"
                value={areaForm.introduction}
                onChange={(e) => setAreaForm({ ...areaForm, introduction: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Motivation"
                value={areaForm.motivation}
                onChange={(e) => setAreaForm({ ...areaForm, motivation: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Objectives (one per line)"
                value={areaForm.objectivesText}
                onChange={(e) => setAreaForm({ ...areaForm, objectivesText: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Methodologies (one per line)"
                value={areaForm.methodologiesText}
                onChange={(e) => setAreaForm({ ...areaForm, methodologiesText: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                placeholder="Keywords (comma-separated)"
                value={areaForm.keywordsText}
                onChange={(e) => setAreaForm({ ...areaForm, keywordsText: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <MediaPicker
                label="Theme Image / Diagram (optional)"
                value={areaForm.coverImageUrl || ''}
                onChange={(url) => setAreaForm({ ...areaForm, coverImageUrl: url })}
                category="project"
              />
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={areaForm.isPublished}
                  onChange={(e) => setAreaForm({ ...areaForm, isPublished: e.target.checked })}
                  className="w-4 h-4 accent-[#5bb02a]"
                />
                Published
              </label>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setAreaEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
              >
                Save Theme
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

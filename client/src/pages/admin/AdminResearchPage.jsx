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
  const facilitiesQuery = useQuery({
    queryKey: ['admin-facilities'],
    queryFn: () => publicApi.getFacilities({ all: 'true' }),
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
    iconKey: 'activity',
    displayOrder: 0,
    isPublished: true,
  });

  const [facEditing, setFacEditing] = useState(null);
  const [facForm, setFacForm] = useState({
    name: '',
    category: 'biosignal',
    description: '',
    specificationsText: '',
    imageUrl: '',
    status: 'available',
    isPublished: true,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-research-areas'] });
    queryClient.invalidateQueries({ queryKey: ['research-areas'] });
    queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
    queryClient.invalidateQueries({ queryKey: ['facilities'] });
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
      notify('Research area saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delAreaMut = useMutation({
    mutationFn: adminApi.deleteResearchArea,
    onSuccess: () => {
      invalidate();
      notify('Research area deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const saveFacMut = useMutation({
    mutationFn: (payload) =>
      facEditing === 'new'
        ? adminApi.createFacility(payload)
        : adminApi.updateFacility(facEditing, payload),
    onSuccess: () => {
      invalidate();
      setFacEditing(null);
      notify('Facility saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delFacMut = useMutation({
    mutationFn: adminApi.deleteFacility,
    onSuccess: () => {
      invalidate();
      notify('Facility deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (areasQuery.isLoading || facilitiesQuery.isLoading) return <PageSkeleton />;

  const areas = areasQuery.data || [];
  const facilities = facilitiesQuery.data || [];

  return (
    <div className="space-y-10">
      <PageMeta title="Research Areas & Facilities" />

      {/* Research Areas */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
              Research Areas &amp; Facilities
            </h1>
            <p className="text-sm text-slate-600">
              Manage individual research domains and laboratory infrastructure entries.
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
                iconKey: 'activity',
                displayOrder: areas.length + 1,
                isPublished: true,
              });
              setAreaEditing('new');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Research Area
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
      </section>

      {/* Facilities */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold text-[#0b2a5e]">Facilities &amp; Infrastructure</h2>
          <button
            type="button"
            onClick={() => {
              setFacForm({
                name: '',
                category: 'biosignal',
                description: '',
                specificationsText: '',
                imageUrl: '',
                status: 'available',
                isPublished: true,
              });
              setFacEditing('new');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0b2a5e] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Facility
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {facilities.map((f) => (
            <div
              key={f._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-[11px] font-bold uppercase text-[#2f7d12]">{f.category}</span>
                <h3 className="font-bold text-base mt-1">{f.name}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-3">{f.description}</p>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setFacForm({
                      ...f,
                      specificationsText: (f.specifications || []).join('\n'),
                    });
                    setFacEditing(f._id);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete facility "${f.name}"?`)) delFacMut.mutate(f._id);
                  }}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Area Modal */}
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
                iconKey: areaForm.iconKey,
                displayOrder: Number(areaForm.displayOrder) || 0,
                isPublished: Boolean(areaForm.isPublished),
              });
            }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0b2a5e]">
                {areaEditing === 'new' ? 'Add Research Area' : 'Edit Research Area'}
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
                Save Research Area
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Facility Modal */}
      {facEditing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveFacMut.mutate({
                name: facForm.name,
                category: facForm.category,
                description: facForm.description,
                specifications: String(facForm.specificationsText || '')
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
                imageUrl: facForm.imageUrl || '',
                status: facForm.status,
                isPublished: Boolean(facForm.isPublished),
              });
            }}
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0b2a5e]">
                {facEditing === 'new' ? 'Add Facility' : 'Edit Facility'}
              </h3>
              <button type="button" onClick={() => setFacEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <input
                required
                placeholder="Facility Name *"
                value={facForm.name}
                onChange={(e) => setFacForm({ ...facForm, name: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={facForm.category}
                  onChange={(e) => setFacForm({ ...facForm, category: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="biosignal">Biosignal</option>
                  <option value="computing">Computing</option>
                  <option value="rehabilitation">Rehabilitation</option>
                  <option value="imaging">Imaging</option>
                  <option value="workspace">Workspace</option>
                </select>
                <select
                  value={facForm.status}
                  onChange={(e) => setFacForm({ ...facForm, status: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="available">Available</option>
                  <option value="collaborative">Collaborative</option>
                  <option value="in_setup">In Setup</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Description *"
                value={facForm.description}
                onChange={(e) => setFacForm({ ...facForm, description: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Specifications (one per line)"
                value={facForm.specificationsText}
                onChange={(e) => setFacForm({ ...facForm, specificationsText: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <MediaPicker
                label="Facility Photo"
                value={facForm.imageUrl}
                onChange={(url) => setFacForm({ ...facForm, imageUrl: url })}
                category="facility"
              />
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setFacEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
              >
                Save Facility
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

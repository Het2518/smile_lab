import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi, publicApi } from '../../services/endpoints.js';

const EMPTY_PROJECT = {
  title: '',
  status: 'ongoing',
  overview: '',
  problemStatement: '',
  objectivesText: '',
  methodology: '',
  technologiesText: '',
  outcomesText: '',
  coverImageUrl: '',
  teamIds: [],
  researchAreaIds: [],
  fundingAgency: '',
  isFeatured: false,
  isPublished: true,
};

export function AdminProjectsPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);

  const projectsQuery = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => publicApi.getProjects({ all: 'true', limit: 50 }),
  });
  const peopleQuery = useQuery({
    queryKey: ['admin-researchers'],
    queryFn: () => publicApi.getResearchers({ all: 'true' }),
  });
  const areasQuery = useQuery({
    queryKey: ['admin-research-areas'],
    queryFn: () => publicApi.getResearchAreas({ all: 'true' }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const saveMut = useMutation({
    mutationFn: (payload) =>
      editing === 'new' ? adminApi.createProject(payload) : adminApi.updateProject(editing, payload),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      notify('Project saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delMut = useMutation({
    mutationFn: adminApi.deleteProject,
    onSuccess: () => {
      invalidate();
      notify('Project deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (projectsQuery.isLoading) return <PageSkeleton />;
  const projects = projectsQuery.data?.data || [];
  const people = peopleQuery.data || [];
  const areas = areasQuery.data || [];

  const toggleId = (field, id) => {
    setForm((prev) => {
      const current = prev[field] || [];
      return {
        ...prev,
        [field]: current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  return (
    <div className="space-y-6">
      <PageMeta title="Projects Management" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">Projects Management</h1>
          <p className="text-sm text-slate-600">
            Create, assign researchers, upload images, and manage project status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_PROJECT);
            setEditing('new');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div
            key={p._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#e8f4df] text-[#2f7d12]">
                  {p.status}
                </span>
                <span className="text-xs text-slate-500">
                  {p.isFeatured ? 'Featured · ' : ''}
                  {p.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <h2 className="font-bold text-lg">{p.title}</h2>
              <p className="text-sm text-slate-600 mt-1 line-clamp-2">{p.overview}</p>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setForm({
                    ...EMPTY_PROJECT,
                    ...p,
                    objectivesText: (p.objectives || []).join('\n'),
                    technologiesText: (p.technologies || []).join(', '),
                    outcomesText: (p.outcomes || []).join('\n'),
                    teamIds: (p.teamIds || []).map((t) => (typeof t === 'string' ? t : t._id)),
                    researchAreaIds: (p.researchAreaIds || []).map((a) =>
                      typeof a === 'string' ? a : a._id,
                    ),
                  });
                  setEditing(p._id);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete project "${p.title}"?`)) delMut.mutate(p._id);
                }}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate({
                title: form.title,
                status: form.status,
                overview: form.overview,
                problemStatement: form.problemStatement,
                objectives: String(form.objectivesText || '')
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
                methodology: form.methodology,
                technologies: String(form.technologiesText || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                outcomes: String(form.outcomesText || '')
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
                coverImageUrl: form.coverImageUrl || '',
                teamIds: form.teamIds,
                researchAreaIds: form.researchAreaIds,
                fundingAgency: form.fundingAgency || '',
                isFeatured: Boolean(form.isFeatured),
                isPublished: Boolean(form.isPublished),
              });
            }}
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#0b2a5e]">
                {editing === 'new' ? 'Create Project' : 'Edit Project'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4">
                <input
                  required
                  placeholder="Project Title *"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="proposed">Proposed</option>
                </select>
              </div>

              <textarea
                required
                rows={2}
                placeholder="Project Overview *"
                value={form.overview}
                onChange={(e) => setForm({ ...form, overview: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Problem Statement"
                value={form.problemStatement}
                onChange={(e) => setForm({ ...form, problemStatement: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Methodology"
                value={form.methodology}
                onChange={(e) => setForm({ ...form, methodology: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <textarea
                  rows={2}
                  placeholder="Objectives (one per line)"
                  value={form.objectivesText}
                  onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Outcomes (one per line)"
                  value={form.outcomesText}
                  onChange={(e) => setForm({ ...form, outcomesText: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <input
                placeholder="Technologies (comma-separated, e.g. PyTorch, sEMG, XAI)"
                value={form.technologiesText}
                onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />

              <MediaPicker
                label="Cover Image or Architecture Diagram"
                value={form.coverImageUrl}
                onChange={(url) => setForm({ ...form, coverImageUrl: url })}
                category="project"
              />

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Assign Team Members
                </label>
                <div className="flex flex-wrap gap-2">
                  {people.map((person) => (
                    <label
                      key={person._id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs cursor-pointer ${
                        form.teamIds.includes(person._id)
                          ? 'bg-[#0b2a5e] text-white border-[#0b2a5e]'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={form.teamIds.includes(person._id)}
                        onChange={() => toggleId('teamIds', person._id)}
                      />
                      {person.name}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Research Areas
                </label>
                <div className="flex flex-wrap gap-2">
                  {areas.map((area) => (
                    <label
                      key={area._id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs cursor-pointer ${
                        form.researchAreaIds.includes(area._id)
                          ? 'bg-[#5bb02a] text-white border-[#5bb02a]'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={form.researchAreaIds.includes(area._id)}
                        onChange={() => toggleId('researchAreaIds', area._id)}
                      />
                      {area.shortTitle}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="w-4 h-4 accent-[#5bb02a]"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="w-4 h-4 accent-[#5bb02a]"
                  />
                  Published
                </label>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMut.isPending}
                className="px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
              >
                {saveMut.isPending ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

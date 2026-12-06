import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage, resolveAssetUrl } from '../../services/api.js';
import { adminApi, publicApi } from '../../services/endpoints.js';

const EMPTY_PERSON = {
  name: '',
  slug: '',
  category: 'mtech',
  designation: 'M.Tech Research Student',
  affiliation: 'SMILE Lab, DAU Gandhinagar',
  email: '',
  phone: '',
  office: '',
  photoUrl: '',
  shortBio: '',
  biography: '',
  currentResearchWork: '',
  researchInterestsText: '',
  technicalInterestsText: '',
  achievementsText: '',
  teachingText: '',
  links: { github: '', linkedin: '', googleScholar: '', website: '', universityProfile: '' },
  displayOrder: 10,
  isVisible: true,
  isProfileIncomplete: false,
};

export function AdminPeoplePage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PERSON);

  const peopleQuery = useQuery({
    queryKey: ['admin-researchers'],
    queryFn: () => publicApi.getResearchers({ all: 'true' }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-researchers'] });
    queryClient.invalidateQueries({ queryKey: ['researchers'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const saveMut = useMutation({
    mutationFn: (payload) =>
      editing && editing !== 'new'
        ? adminApi.updateResearcher(editing, payload)
        : adminApi.createResearcher(payload),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      notify('Researcher profile saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const deleteMut = useMutation({
    mutationFn: adminApi.deleteResearcher,
    onSuccess: () => {
      invalidate();
      notify('Researcher deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const openNew = () => {
    setForm(EMPTY_PERSON);
    setEditing('new');
  };

  const openEdit = (p) => {
    setForm({
      ...EMPTY_PERSON,
      ...p,
      researchInterestsText: (p.researchInterests || []).join(', '),
      technicalInterestsText: (p.technicalInterests || []).join(', '),
      achievementsText: (p.achievements || []).join('\n'),
      teachingText: (p.teaching || []).join(', '),
      links: { ...EMPTY_PERSON.links, ...(p.links || {}) },
    });
    setEditing(p._id);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const splitComma = (s) =>
      String(s || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
    const splitLines = (s) =>
      String(s || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

    const payload = {
      name: form.name,
      ...(form.slug ? { slug: form.slug } : {}),
      category: form.category,
      designation: form.designation,
      affiliation: form.affiliation,
      email: form.email || '',
      phone: form.phone || '',
      office: form.office || '',
      photoUrl: form.photoUrl || '',
      shortBio: form.shortBio || '',
      biography: form.biography || '',
      currentResearchWork: form.currentResearchWork || '',
      researchInterests: splitComma(form.researchInterestsText),
      technicalInterests: splitComma(form.technicalInterestsText),
      achievements: splitLines(form.achievementsText),
      teaching: splitComma(form.teachingText),
      links: form.links,
      displayOrder: Number(form.displayOrder) || 10,
      isVisible: Boolean(form.isVisible),
      isProfileIncomplete: Boolean(form.isProfileIncomplete),
    };
    saveMut.mutate(payload);
  };

  if (peopleQuery.isLoading) return <PageSkeleton />;
  const people = peopleQuery.data || [];

  return (
    <div className="space-y-6">
      <PageMeta title="People Management" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
            People &amp; Team Management
          </h1>
          <p className="text-sm text-slate-600">
            Manage Faculty, M.Tech Students, PhD Scholars, Alumni, and Collaborators.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Person
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {people.map((p) => (
          <div
            key={p._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              {p.photoUrl ? (
                <img
                  src={resolveAssetUrl(p.photoUrl)}
                  alt={p.name}
                  className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-[#0b2a5e] text-white font-bold flex items-center justify-center shrink-0">
                  {p.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#e8f4df] text-[#2f7d12]">
                    {p.category}
                  </span>
                  {!p.isVisible && (
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      Hidden
                    </span>
                  )}
                </div>
                <h2 className="font-bold text-base truncate mt-1">{p.name}</h2>
                <p className="text-xs text-slate-500 truncate">{p.designation}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Order: {p.displayOrder}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete profile for ${p.name}?`)) {
                      deleteMut.mutate(p._id);
                    }
                  }}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#0b2a5e]">
                {editing === 'new' ? 'Add Researcher Profile' : `Edit ${form.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="faculty">Faculty</option>
                    <option value="collaborator">Collaborator</option>
                    <option value="phd">PhD Scholar</option>
                    <option value="mtech">M.Tech Student</option>
                    <option value="btech">B.Tech Student</option>
                    <option value="intern">Intern</option>
                    <option value="associate">Research Associate</option>
                    <option value="alumni">Alumni</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Designation *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email || ''}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <MediaPicker
                label="Profile Photo"
                value={form.photoUrl}
                onChange={(url) => setForm({ ...form, photoUrl: url })}
                category="profile"
              />

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Short Bio</label>
                <textarea
                  rows={2}
                  value={form.shortBio}
                  onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Full Biography
                </label>
                <textarea
                  rows={3}
                  value={form.biography}
                  onChange={(e) => setForm({ ...form, biography: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Current Research Work
                </label>
                <input
                  type="text"
                  value={form.currentResearchWork || ''}
                  onChange={(e) => setForm({ ...form, currentResearchWork: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Research Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.researchInterestsText}
                    onChange={(e) => setForm({ ...form, researchInterestsText: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Technical Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.technicalInterestsText}
                    onChange={(e) => setForm({ ...form, technicalInterestsText: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="GitHub URL"
                  value={form.links.github || ''}
                  onChange={(e) =>
                    setForm({ ...form, links: { ...form.links, github: e.target.value } })
                  }
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="LinkedIn URL"
                  value={form.links.linkedin || ''}
                  onChange={(e) =>
                    setForm({ ...form, links: { ...form.links, linkedin: e.target.value } })
                  }
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="Portfolio / Website URL"
                  value={form.links.website || ''}
                  onChange={(e) =>
                    setForm({ ...form, links: { ...form.links, website: e.target.value } })
                  }
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="DAU Faculty Profile URL"
                  value={form.links.universityProfile || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      links: { ...form.links, universityProfile: e.target.value },
                    })
                  }
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold uppercase text-slate-600">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className="w-20 min-h-[38px] px-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isVisible}
                    onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                    className="w-4 h-4 accent-[#5bb02a]"
                  />
                  Visible on public site
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isProfileIncomplete}
                    onChange={(e) => setForm({ ...form, isProfileIncomplete: e.target.checked })}
                    className="w-4 h-4 accent-amber-600"
                  />
                  Mark as placeholder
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
                {saveMut.isPending ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

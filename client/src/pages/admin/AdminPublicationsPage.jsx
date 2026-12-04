import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi, publicApi } from '../../services/endpoints.js';

const EMPTY_PUB = {
  title: '',
  category: 'Journal',
  year: new Date().getFullYear(),
  authorsText: '',
  venue: '',
  doi: '',
  externalUrl: '',
  pdfUrl: '',
  abstract: '',
  isFeatured: false,
  isPublished: true,
};

export function AdminPublicationsPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PUB);

  const pubsQuery = useQuery({
    queryKey: ['admin-publications', category, q, page],
    queryFn: () =>
      publicApi.getPublications({
        all: 'true',
        category,
        q: q || undefined,
        page,
        limit: 20,
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-publications'] });
    queryClient.invalidateQueries({ queryKey: ['publications'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const saveMut = useMutation({
    mutationFn: (payload) =>
      editing === 'new'
        ? adminApi.createPublication(payload)
        : adminApi.updatePublication(editing, payload),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      notify('Publication saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delMut = useMutation({
    mutationFn: adminApi.deletePublication,
    onSuccess: () => {
      invalidate();
      notify('Publication deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (pubsQuery.isLoading) return <PageSkeleton />;
  const items = pubsQuery.data?.data || [];
  const meta = pubsQuery.data?.meta || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="space-y-6">
      <PageMeta title="Publications Management" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
            Publication Management ({meta.total})
          </h1>
          <p className="text-sm text-slate-600">
            Add papers, upload PDFs, manage DOIs, and feature selected publications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_PUB);
            setEditing('new');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Publication
        </button>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="all">All Categories</option>
          <option value="Journal">Journal</option>
          <option value="Conference">Conference</option>
          <option value="Chapter">Book Chapter</option>
          <option value="Patent">Patent</option>
          <option value="Preprint">Preprint</option>
        </select>

        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search title, author, venue..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Year</th>
              <th className="py-3 px-4">Title &amp; Venue</th>
              <th className="py-3 px-4">Featured</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((pub) => (
              <tr key={pub._id}>
                <td className="py-3 px-4 text-xs font-bold text-[#0b2a5e]">{pub.category}</td>
                <td className="py-3 px-4 text-xs">{pub.year || '—'}</td>
                <td className="py-3 px-4 max-w-xl">
                  <div className="font-semibold line-clamp-2">{pub.title}</div>
                  <div className="text-xs text-slate-500 truncate">{pub.venue}</div>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() =>
                      saveMut.mutate({ isFeatured: !pub.isFeatured })
                    }
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      pub.isFeatured ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-slate-500'
                    }`}
                    title="Toggle featured"
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({
                        ...EMPTY_PUB,
                        ...pub,
                        year: pub.year || '',
                        authorsText: (pub.authors || []).join(', '),
                      });
                      setEditing(pub._id);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold mr-2 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Delete this publication?')) delMut.mutate(pub._id);
                    }}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            Prev
          </button>
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate({
                title: form.title,
                category: form.category,
                year: form.year ? Number(form.year) : null,
                authors: String(form.authorsText || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                venue: form.venue,
                doi: form.doi || '',
                externalUrl: form.externalUrl || '',
                pdfUrl: form.pdfUrl || '',
                abstract: form.abstract || '',
                isFeatured: Boolean(form.isFeatured),
                isPublished: Boolean(form.isPublished),
              });
            }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#0b2a5e]">
                {editing === 'new' ? 'Add Publication' : 'Edit Publication'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <input
                required
                placeholder="Publication Title *"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="Journal">Journal</option>
                  <option value="Conference">Conference</option>
                  <option value="Chapter">Book Chapter</option>
                  <option value="Patent">Patent</option>
                  <option value="Preprint">Preprint</option>
                </select>
                <input
                  type="number"
                  placeholder="Year (e.g. 2026)"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <input
                required
                placeholder="Authors (comma-separated, e.g. A. Vijayvargiya, H. Monpara)"
                value={form.authorsText}
                onChange={(e) => setForm({ ...form, authorsText: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                required
                placeholder="Venue / Journal / Conference *"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  placeholder="DOI (e.g. 10.1109/...)"
                  value={form.doi || ''}
                  onChange={(e) => setForm({ ...form, doi: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  placeholder="External URL"
                  value={form.externalUrl || ''}
                  onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <MediaPicker
                label="Paper PDF"
                value={form.pdfUrl || ''}
                onChange={(url) => setForm({ ...form, pdfUrl: url })}
                accept="application/pdf"
                kind="pdf"
                category="publication"
              />
              <textarea
                rows={3}
                placeholder="Abstract (optional)"
                value={form.abstract || ''}
                onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="flex gap-6">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="w-4 h-4 accent-[#5bb02a]"
                  />
                  Featured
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
                Save Publication
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

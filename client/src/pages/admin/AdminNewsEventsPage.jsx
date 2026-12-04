import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi, publicApi } from '../../services/endpoints.js';

export function AdminNewsEventsPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const newsQuery = useQuery({
    queryKey: ['admin-news'],
    queryFn: () => publicApi.getNews({ all: 'true', limit: 50 }),
  });
  const eventsQuery = useQuery({
    queryKey: ['admin-events'],
    queryFn: () => publicApi.getEvents({ all: 'true' }),
  });

  const [newsEditing, setNewsEditing] = useState(null);
  const [newsForm, setNewsForm] = useState({
    title: '',
    type: 'news',
    summary: '',
    content: '',
    dateLabel: '2026',
    status: 'published',
    coverImageUrl: '',
    tagsText: '',
  });

  const [evEditing, setEvEditing] = useState(null);
  const [evForm, setEvForm] = useState({
    title: '',
    type: 'workshop',
    description: '',
    location: '',
    startDate: '',
    status: 'published',
    coverImageUrl: '',
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-news'] });
    queryClient.invalidateQueries({ queryKey: ['news'] });
    queryClient.invalidateQueries({ queryKey: ['admin-events'] });
    queryClient.invalidateQueries({ queryKey: ['events'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const saveNewsMut = useMutation({
    mutationFn: (payload) =>
      newsEditing === 'new' ? adminApi.createNews(payload) : adminApi.updateNews(newsEditing, payload),
    onSuccess: () => {
      invalidate();
      setNewsEditing(null);
      notify('News item saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delNewsMut = useMutation({
    mutationFn: adminApi.deleteNews,
    onSuccess: () => {
      invalidate();
      notify('News deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const saveEvMut = useMutation({
    mutationFn: (payload) =>
      evEditing === 'new' ? adminApi.createEvent(payload) : adminApi.updateEvent(evEditing, payload),
    onSuccess: () => {
      invalidate();
      setEvEditing(null);
      notify('Event saved', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delEvMut = useMutation({
    mutationFn: adminApi.deleteEvent,
    onSuccess: () => {
      invalidate();
      notify('Event deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (newsQuery.isLoading || eventsQuery.isLoading) return <PageSkeleton />;
  const news = newsQuery.data?.data || [];
  const events = eventsQuery.data || [];

  return (
    <div className="space-y-10">
      <PageMeta title="News & Events Management" />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">News &amp; Events</h1>
            <p className="text-sm text-slate-600">
              Publish announcements, research achievements, awards, and upcoming events.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNewsForm({
                title: '',
                type: 'news',
                summary: '',
                content: '',
                dateLabel: '2026',
                status: 'published',
                coverImageUrl: '',
                tagsText: '',
              });
              setNewsEditing('new');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Post News
          </button>
        </div>

        <div className="space-y-3">
          {news.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#2f7d12]">{item.dateLabel}</span>
                  <span className="uppercase text-slate-500">· {item.type}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      item.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h2 className="font-bold text-base mt-1">{item.title}</h2>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{item.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setNewsForm({
                      ...item,
                      tagsText: (item.tags || []).join(', '),
                    });
                    setNewsEditing(item._id);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete this news article?')) delNewsMut.mutate(item._id);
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

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold text-[#0b2a5e]">Conferences &amp; Events</h2>
          <button
            type="button"
            onClick={() => {
              setEvForm({
                title: '',
                type: 'workshop',
                description: '',
                location: '',
                startDate: new Date().toISOString().slice(0, 10),
                status: 'published',
                coverImageUrl: '',
              });
              setEvEditing('new');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0b2a5e] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Event
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => (
            <div
              key={ev._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold uppercase text-[#2f7d12]">{ev.type}</span>
                  <span>{new Date(ev.startDate).toLocaleDateString()}</span>
                </div>
                <h3 className="font-bold text-base mt-1">{ev.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{ev.location}</p>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEvForm({
                      ...ev,
                      startDate: ev.startDate ? ev.startDate.slice(0, 10) : '',
                    });
                    setEvEditing(ev._id);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete this event?')) delEvMut.mutate(ev._id);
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

      {/* News Modal */}
      {newsEditing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveNewsMut.mutate({
                title: newsForm.title,
                type: newsForm.type,
                summary: newsForm.summary,
                content: newsForm.content,
                dateLabel: newsForm.dateLabel,
                status: newsForm.status,
                coverImageUrl: newsForm.coverImageUrl || '',
                tags: String(newsForm.tagsText || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              });
            }}
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0b2a5e]">
                {newsEditing === 'new' ? 'Post News Article' : 'Edit News Article'}
              </h3>
              <button type="button" onClick={() => setNewsEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <input
                required
                placeholder="Headline *"
                value={newsForm.title}
                onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={newsForm.type}
                  onChange={(e) => setNewsForm({ ...newsForm, type: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="news">News</option>
                  <option value="announcement">Announcement</option>
                  <option value="achievement">Achievement</option>
                  <option value="award">Award</option>
                  <option value="research_update">Research Update</option>
                </select>
                <input
                  required
                  placeholder="Date Label (e.g. Dec 2026)"
                  value={newsForm.dateLabel}
                  onChange={(e) => setNewsForm({ ...newsForm, dateLabel: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <select
                  value={newsForm.status}
                  onChange={(e) => setNewsForm({ ...newsForm, status: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                placeholder="Summary *"
                value={newsForm.summary}
                onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Full Content"
                value={newsForm.content}
                onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <MediaPicker
                label="Cover Image"
                value={newsForm.coverImageUrl}
                onChange={(url) => setNewsForm({ ...newsForm, coverImageUrl: url })}
                category="gallery"
              />
              <input
                placeholder="Tags (comma-separated)"
                value={newsForm.tagsText}
                onChange={(e) => setNewsForm({ ...newsForm, tagsText: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setNewsEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
              >
                Save News
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Event Modal */}
      {evEditing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveEvMut.mutate({
                title: evForm.title,
                type: evForm.type,
                description: evForm.description,
                location: evForm.location,
                startDate: evForm.startDate,
                status: evForm.status,
                coverImageUrl: evForm.coverImageUrl || '',
              });
            }}
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0b2a5e]">
                {evEditing === 'new' ? 'Add Event' : 'Edit Event'}
              </h3>
              <button type="button" onClick={() => setEvEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <input
                required
                placeholder="Event Title *"
                value={evForm.title}
                onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={evForm.type}
                  onChange={(e) => setEvForm({ ...evForm, type: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="conference">Conference</option>
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="symposium">Symposium</option>
                  <option value="colloquium">Colloquium</option>
                </select>
                <input
                  required
                  type="date"
                  value={evForm.startDate}
                  onChange={(e) => setEvForm({ ...evForm, startDate: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                />
                <select
                  value={evForm.status}
                  onChange={(e) => setEvForm({ ...evForm, status: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <input
                required
                placeholder="Location *"
                value={evForm.location}
                onChange={(e) => setEvForm({ ...evForm, location: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Description *"
                value={evForm.description}
                onChange={(e) => setEvForm({ ...evForm, description: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <MediaPicker
                label="Event Photo"
                value={evForm.coverImageUrl}
                onChange={(url) => setEvForm({ ...evForm, coverImageUrl: url })}
                category="gallery"
              />
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setEvEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
              >
                Save Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Check, MailOpen, Trash2 } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

export function AdminMessagesPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');

  const msgQuery = useQuery({
    queryKey: ['admin-messages', statusFilter],
    queryFn: () => adminApi.getMessages({ status: statusFilter || undefined, limit: 40 }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateMessage(id, data),
    onSuccess: () => {
      invalidate();
      notify('Message updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delMut = useMutation({
    mutationFn: adminApi.deleteMessage,
    onSuccess: () => {
      invalidate();
      notify('Message deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (msgQuery.isLoading) return <PageSkeleton />;
  const messages = msgQuery.data?.data || [];
  const unreadCount = msgQuery.data?.extra?.unreadCount || 0;

  return (
    <div className="space-y-6">
      <PageMeta title="Contact Inquiries" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
            Contact Inquiries ({unreadCount} unread)
          </h1>
          <p className="text-sm text-slate-600">
            Review prospective PhD/M.Tech inquiries and collaboration requests.
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { id: '', label: 'All' },
            { id: 'unread', label: 'Unread' },
            { id: 'read', label: 'Read' },
            { id: 'archived', label: 'Archived' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                statusFilter === f.id
                  ? 'bg-[#0b2a5e] text-white border-[#0b2a5e]'
                  : 'bg-white border-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <EmptyState title="No messages in this view" />
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`rounded-2xl border bg-white p-5 space-y-3 ${
                msg.status === 'unread' ? 'border-[#5bb02a] ring-1 ring-[#5bb02a]/30' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-[#0b2a5e]">
                      {msg.inquiryType}
                    </span>
                    <span
                      className={`font-bold uppercase px-2 py-0.5 rounded-full ${
                        msg.status === 'unread'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {msg.status}
                    </span>
                    <span className="text-slate-500">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="font-bold text-lg mt-1.5">{msg.subject}</h2>
                  <p className="text-xs text-slate-600">
                    From: <strong>{msg.name}</strong> ({msg.email})
                    {msg.affiliation ? ` · ${msg.affiliation}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {msg.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => updateMut.mutate({ id: msg._id, data: { status: 'read' } })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Mark Read
                    </button>
                  )}
                  {msg.status !== 'unread' && (
                    <button
                      type="button"
                      onClick={() => updateMut.mutate({ id: msg._id, data: { status: 'unread' } })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      <MailOpen className="w-3.5 h-3.5" /> Unread
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => updateMut.mutate({ id: msg._id, data: { status: 'archived' } })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Delete this inquiry?')) delMut.mutate(msg._id);
                    }}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-4 whitespace-pre-line">
                {msg.message}
              </p>

              <div>
                <input
                  type="text"
                  defaultValue={msg.adminNote || ''}
                  placeholder="Internal admin note (press blur to save)..."
                  onBlur={(e) => {
                    if (e.target.value !== (msg.adminNote || '')) {
                      updateMut.mutate({ id: msg._id, data: { adminNote: e.target.value } });
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

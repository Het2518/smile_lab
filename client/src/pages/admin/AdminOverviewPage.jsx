import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  FolderGit2,
  GraduationCap,
  Image,
  Mail,
  Newspaper,
  Plus,
  Users,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { adminApi } from '../../services/endpoints.js';

export function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: adminApi.getOverview,
  });

  if (isLoading || !data) return <PageSkeleton />;
  const { counts, publicationsByCategory = [], recentAuditLogs = [], recentMessages = [] } = data;

  const statCards = [
    { label: 'Total Researchers', value: counts.totalResearchers, icon: Users, to: '/admin/people' },
    { label: 'M.Tech Students', value: counts.mtechStudents, icon: GraduationCap, to: '/admin/people' },
    { label: 'Research Projects', value: counts.totalProjects, icon: FolderGit2, to: '/admin/projects' },
    { label: 'Publications & Patents', value: counts.totalPublications, icon: BookOpen, to: '/admin/publications' },
    { label: 'News Articles', value: counts.totalNews, icon: Newspaper, to: '/admin/news' },
    { label: 'Activities', value: counts.totalEvents, icon: Newspaper, to: '/admin/news' },
    {
      label: 'Openings Applications',
      value: counts.totalApplications || 0,
      icon: Users,
      to: '/admin/applications',
      highlight: (counts.pendingApplications || 0) > 0,
    },
    {
      label: 'Unread Inquiries',
      value: counts.unreadMessages,
      icon: Mail,
      to: '/admin/messages',
      highlight: counts.unreadMessages > 0,
    },
    { label: 'Media Assets', value: counts.mediaCount, icon: Image, to: '/admin/media' },
  ];

  return (
    <div className="space-y-8">
      <PageMeta title="Admin Overview" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">Dashboard Overview</h1>
          <p className="text-sm text-slate-600 mt-1">
            Live database metrics across SMILE Lab public website collections.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/publications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#5bb02a] text-white text-xs font-semibold hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Add Publication
          </Link>
          <Link
            to="/admin/news"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Post News
          </Link>
        </div>
      </div>

      {/* Live DB Counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className={`rounded-2xl border p-5 bg-white hover:border-[#5bb02a] transition ${
                card.highlight ? 'border-amber-400 ring-1 ring-amber-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <Icon className="w-4 h-4 text-[#5bb02a]" />
              </div>
              <div className="font-display font-extrabold text-3xl text-[#0b2a5e]">{card.value}</div>
            </Link>
          );
        })}
      </div>

      {/* Breakdown + Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-lg text-[#0b2a5e] mb-4">Content &amp; Publication Breakdown</h2>
          <div className="space-y-3">
            {publicationsByCategory.map((row) => {
              const pct = counts.totalPublications
                ? Math.round((row.count / counts.totalPublications) * 100)
                : 0;
              return (
                <div key={row._id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{row._id}</span>
                    <span className="font-bold text-[#0b2a5e]">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#5bb02a] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50">
              <strong className="block text-base text-[#0b2a5e]">{counts.publishedNews}</strong>
              Published News
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50">
              <strong className="block text-base text-amber-700">{counts.draftNews}</strong>
              Draft News
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50">
              <strong className="block text-base text-[#2f7d12]">{counts.ongoingProjects}</strong>
              Ongoing Projects
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-[#0b2a5e]">Recent Contact Inquiries</h2>
            <Link to="/admin/messages" className="text-xs font-semibold text-[#2f7d12] hover:underline">
              Open inbox →
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-slate-500">No contact inquiries yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {recentMessages.map((msg) => (
                <li key={msg._id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{msg.subject}</div>
                    <div className="text-xs text-slate-500">
                      {msg.name} · {msg.email}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                      msg.status === 'unread'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {msg.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg text-[#0b2a5e]">Recent Administrative Activity</h2>
          <Link to="/admin/users" className="text-xs font-semibold text-[#2f7d12] hover:underline">
            Full audit log →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Summary</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentAuditLogs.map((log) => (
                <tr key={log._id}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-[#0b2a5e]">
                    {log.action}
                  </td>
                  <td className="py-2.5 pr-4">{log.summary}</td>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">{log.actorEmail}</td>
                  <td className="py-2.5 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Search, Trash2, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

const STATUS_BADGES = {
  Pending: 'bg-amber-100 text-amber-900',
  'Under Review': 'bg-blue-100 text-blue-900',
  Shortlisted: 'bg-emerald-100 text-emerald-900',
  Selected: 'bg-green-200 text-green-950',
  Rejected: 'bg-rose-100 text-rose-900',
};

export function AdminApplicationsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const canDelete = ['super_admin', 'admin'].includes(user?.role);

  const [statusFilter, setStatusFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [degreeFilter, setDegreeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [editStatus, setEditStatus] = useState('Pending');

  const appsQuery = useQuery({
    queryKey: ['admin-applications', statusFilter, areaFilter, degreeFilter, search, page],
    queryFn: () =>
      adminApi.getApplications({
        status: statusFilter,
        areaOfInterest: areaFilter,
        degree: degreeFilter,
        q: search || undefined,
        page,
        limit: 20,
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-applications'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateApplication(id, data),
    onSuccess: (updated) => {
      invalidate();
      setSelected(updated);
      notify('Application updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delMut = useMutation({
    mutationFn: adminApi.deleteApplication,
    onSuccess: () => {
      invalidate();
      setSelected(null);
      notify('Application deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const handleDownloadCv = async (app) => {
    try {
      const blob = await adminApi.downloadApplicationCv(app._id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = app.cvFile?.originalName || `${app.fullName}-CV.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      notify(getErrorMessage(err, 'Failed to download CV'), 'error');
    }
  };

  if (appsQuery.isLoading) return <PageSkeleton />;
  const applications = appsQuery.data?.data || [];
  const meta = appsQuery.data?.meta || { page: 1, totalPages: 1, total: 0 };
  const pendingCount = appsQuery.data?.extra?.pendingCount || 0;

  return (
    <div className="space-y-6">
      <PageMeta title="Openings Applications" />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
          Openings Applications ({meta.total})
        </h1>
        <p className="text-sm text-slate-600">
          Review student &amp; researcher applications, download PDF CVs securely, update status, and record remarks ({pendingCount} pending).
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, institution..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Selected">Selected</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={areaFilter}
          onChange={(e) => {
            setAreaFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="all">All Research Interests</option>
          <option value="Human Activity Recognition (HAR)">Human Activity Recognition (HAR)</option>
          <option value="ECG and Biomedical Signal Processing">
            ECG and Biomedical Signal Processing
          </option>
          <option value="Brain-Computer Interface (BCI)">Brain-Computer Interface (BCI)</option>
          <option value="Tiny Object Detection">Tiny Object Detection</option>
          <option value="Neural Rehabilitation & Gait Analysis">
            Neural Rehabilitation &amp; Gait Analysis
          </option>
          <option value="Medical Imaging & Explainable Health AI">
            Medical Imaging &amp; Explainable Health AI
          </option>
        </select>

        <select
          value={degreeFilter}
          onChange={(e) => {
            setDegreeFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="all">All Qualifications</option>
          <option value="B.Tech">B.Tech</option>
          <option value="M.Tech">M.Tech</option>
          <option value="M.Sc">M.Sc</option>
          <option value="PhD">PhD</option>
        </select>
      </div>

      {applications.length === 0 ? (
        <EmptyState title="No applications match these filters" />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Degree &amp; Institution</th>
                <th className="py-3 px-4">Area of Interest</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app._id}>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0b2a5e]">{app.fullName}</div>
                    <div className="text-xs text-slate-500">{app.email}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <div className="font-semibold">
                      {app.degree} ({app.semesterOrYear})
                    </div>
                    <div className="text-slate-500">{app.institution}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">{app.areaOfInterest}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        STATUS_BADGES[app.status] || 'bg-slate-100'
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(app);
                        setEditStatus(app.status);
                        setRemarks(app.adminRemarks || '');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadCv(app)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold cursor-pointer"
                      title="Download PDF CV"
                    >
                      <Download className="w-3.5 h-3.5" /> CV
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete application from ${app.fullName}?`)) {
                            delMut.mutate(app._id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
          >
            Previous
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

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-[#0b2a5e]">{selected.fullName}</h2>
                <p className="text-xs text-slate-500">
                  {selected.email} · {selected.phone}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl">
                <div>
                  <strong>Institution:</strong> {selected.institution}
                </div>
                <div>
                  <strong>Degree / Sem:</strong> {selected.degree} ({selected.semesterOrYear})
                </div>
                <div>
                  <strong>Area of Interest:</strong> {selected.areaOfInterest}
                </div>
                <div>
                  <strong>Skills:</strong> {selected.technicalSkills}
                </div>
                {selected.linkedinUrl && (
                  <div>
                    <strong>LinkedIn:</strong>{' '}
                    <a
                      href={selected.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-700 underline"
                    >
                      Profile
                    </a>
                  </div>
                )}
                {selected.portfolioUrl && (
                  <div>
                    <strong>GitHub/Portfolio:</strong>{' '}
                    <a
                      href={selected.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-700 underline"
                    >
                      Link
                    </a>
                  </div>
                )}
              </div>

              <div>
                <strong className="block text-xs uppercase text-slate-500 mb-1">
                  Statement of Interest
                </strong>
                <p className="text-slate-700 whitespace-pre-line bg-slate-50 p-3.5 rounded-xl">
                  {selected.statementOfInterest}
                </p>
              </div>

              {selected.previousExperience && (
                <div>
                  <strong className="block text-xs uppercase text-slate-500 mb-1">
                    Previous Research / Project Experience
                  </strong>
                  <p className="text-slate-700 whitespace-pre-line">{selected.previousExperience}</p>
                </div>
              )}

              {selected.additionalInfo && (
                <div>
                  <strong className="block text-xs uppercase text-slate-500 mb-1">
                    Additional Information
                  </strong>
                  <p className="text-slate-700">{selected.additionalInfo}</p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Application Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => handleDownloadCv(selected)}
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download CV ({selected.cvFile?.originalName})
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Internal Admin Remarks
                </label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                  placeholder="Interview notes, feedback, or next steps..."
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={updateMut.isPending}
                onClick={() =>
                  updateMut.mutate({
                    id: selected._id,
                    data: { status: editStatus, adminRemarks: remarks },
                  })
                }
                className="px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
              >
                Save Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

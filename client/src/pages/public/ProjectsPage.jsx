import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

export function ProjectsPage() {
  const [status, setStatus] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['projects', status],
    queryFn: () => publicApi.getProjects({ status, limit: 50 }),
  });

  if (isLoading) return <PageSkeleton />;
  const projects = data?.data || [];

  return (
    <>
      <PageMeta
        title="Research Projects"
        description="Ongoing and completed biomedical signal processing, robotics rehabilitation, and explainable health AI projects at SMILE Lab."
      />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold">Research Projects</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
            Translational projects bridging biomedical hardware, wearable telemetry, and explainable deep learning.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: 'all', label: 'All Projects' },
            { id: 'ongoing', label: 'Ongoing' },
            { id: 'completed', label: 'Completed' },
            { id: 'proposed', label: 'Proposed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatus(tab.id)}
              className={`min-h-[42px] px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                status === tab.id
                  ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                  : 'border-[var(--smile-line)] bg-[var(--smile-bg)] hover:border-[var(--smile-green)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {projects.length === 0 ? (
          <EmptyState
            title="No projects match this status"
            description="Try selecting another filter or check back soon."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((p) => (
              <Link
                key={p._id}
                to={`/projects/${p.slug}`}
                className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] overflow-hidden hover:border-[var(--smile-green)] hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {p.coverImageUrl && (
                    <div className="h-48 overflow-hidden bg-slate-900">
                      <img
                        src={resolveAssetUrl(p.coverImageUrl)}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                          p.status === 'ongoing'
                            ? 'bg-[#e8f4df] text-[#2f7d12]'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {p.status}
                      </span>
                      {p.isFeatured && (
                        <span className="text-xs font-semibold text-[var(--smile-green-text)]">
                          Featured
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold group-hover:text-[var(--smile-green-text)] transition">
                      {p.title}
                    </h2>
                    <p className="text-sm text-[var(--smile-soft)] mt-2 line-clamp-3">
                      {p.overview}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[var(--smile-line)] flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(p.technologies || []).slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2 py-0.5 rounded bg-[var(--smile-bg)] border border-[var(--smile-line)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--smile-green-text)] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

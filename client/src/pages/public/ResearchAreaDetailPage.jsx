import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Layers } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { publicApi } from '../../services/endpoints.js';

export function ResearchAreaDetailPage() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['research-area', slug],
    queryFn: () => publicApi.getResearchAreaBySlug(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !data?.area) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-3">Research area not found</h1>
        <Link to="/research" className="text-[var(--smile-green-text)] font-semibold hover:underline">
          ← Back to Research Areas
        </Link>
      </div>
    );
  }

  const { area, projects = [], publications = [] } = data;

  return (
    <>
      <PageMeta title={area.title} description={area.summary} />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/research"
            className="inline-flex items-center gap-1.5 text-sm text-[#9be06a] hover:underline mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> All Research Areas
          </Link>
          <h1 className="text-3xl sm:text-5xl font-extrabold">{area.title}</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">{area.summary}</p>
          <div className="flex flex-wrap gap-2 mt-5">
            {(area.keywords || []).map((k) => (
              <span
                key={k}
                className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-[#9be06a]"
              >
                {k}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-[var(--smile-line)] p-6">
            <h2 className="text-xl font-bold mb-2">Introduction</h2>
            <p className="text-[var(--smile-soft)] leading-relaxed">{area.introduction}</p>
          </div>
          <div className="rounded-2xl border border-[var(--smile-line)] p-6">
            <h2 className="text-xl font-bold mb-2">Research Motivation</h2>
            <p className="text-[var(--smile-soft)] leading-relaxed">{area.motivation}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {area.objectives?.length > 0 && (
            <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6">
              <h2 className="text-xl font-bold mb-4">Research Objectives</h2>
              <ul className="space-y-2.5 text-sm sm:text-base">
                {area.objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[var(--smile-green)] shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {area.methodologies?.length > 0 && (
            <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6">
              <h2 className="text-xl font-bold mb-4">Methodologies</h2>
              <ul className="space-y-2.5 text-sm sm:text-base">
                {area.methodologies.map((m, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Layers className="w-5 h-5 text-[var(--smile-blue)] shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {projects.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Associated Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {projects.map((p) => (
                <Link
                  key={p._id}
                  to={`/projects/${p.slug}`}
                  className="rounded-xl border border-[var(--smile-line)] p-5 hover:border-[var(--smile-green)] transition"
                >
                  <span className="text-xs font-bold uppercase text-[var(--smile-green-text)]">
                    {p.status}
                  </span>
                  <h3 className="font-bold text-lg mt-1">{p.title}</h3>
                  <p className="text-sm text-[var(--smile-soft)] mt-1.5 line-clamp-2">{p.overview}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {publications.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Related Publications</h2>
            <ol className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
              {publications.map((pub) => (
                <li key={pub._id} className="py-3.5">
                  <div className="text-xs font-bold text-[var(--smile-green-text)]">
                    {pub.category} {pub.year ? `· ${pub.year}` : ''}
                  </div>
                  <div className="font-semibold text-base mt-0.5">{pub.title}</div>
                  <div className="text-sm text-[var(--smile-soft)]">
                    {(pub.authors || []).join(', ')} — <em>{pub.venue}</em>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {area.researcherIds?.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Researchers</h2>
            <div className="flex flex-wrap gap-4">
              {area.researcherIds.map((r) => (
                <Link
                  key={r._id}
                  to={`/people/${r.slug}`}
                  className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-surface)] px-4 py-3 hover:border-[var(--smile-green)] transition"
                >
                  <div className="font-bold text-sm">{r.name}</div>
                  <div className="text-xs text-[var(--smile-soft)]">{r.designation}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

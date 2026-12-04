import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, ExternalLink, FlaskConical } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => publicApi.getProjectBySlug(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-3">Project not found</h1>
        <Link to="/projects" className="text-[var(--smile-green-text)] font-semibold hover:underline">
          ← Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageMeta title={project.title} description={project.overview} />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-[#9be06a] hover:underline mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> All Projects
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-white/10 text-[#9be06a]">
              {project.status}
            </span>
            {project.fundingAgency && (
              <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-[#d4ddf5]">
                {project.fundingAgency}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">{project.title}</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-4">{project.overview}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        {project.coverImageUrl && (
          <div className="rounded-2xl overflow-hidden border border-[var(--smile-line)] max-h-[420px]">
            <img
              src={resolveAssetUrl(project.coverImageUrl)}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8">
          <div className="space-y-8">
            {project.problemStatement && (
              <div>
                <h2 className="text-2xl font-extrabold mb-2">Problem Statement</h2>
                <p className="text-[var(--smile-soft)] leading-relaxed">{project.problemStatement}</p>
              </div>
            )}

            {project.objectives?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6">
                <h2 className="text-xl font-bold mb-3">Research Objectives</h2>
                <ul className="space-y-2.5 text-sm sm:text-base">
                  {project.objectives.map((o, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[var(--smile-green)] shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.methodology && (
              <div>
                <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-2">
                  <FlaskConical className="w-6 h-6 text-[var(--smile-green)]" />
                  Methodology
                </h2>
                <p className="text-[var(--smile-soft)] leading-relaxed whitespace-pre-line">
                  {project.methodology}
                </p>
              </div>
            )}

            {project.outcomes?.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold mb-3">Outcomes &amp; Deliverables</h2>
                <ul className="list-disc pl-5 space-y-2 text-[var(--smile-soft)]">
                  {project.outcomes.map((out, i) => (
                    <li key={i}>{out}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-5">
            {project.technologies?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <h3 className="font-bold text-base mb-3">Technologies &amp; Methods</h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs px-2.5 py-1 rounded-md bg-[var(--smile-bg)] border border-[var(--smile-line)] font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {project.researchAreaIds?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <h3 className="font-bold text-base mb-3">Research Areas</h3>
                <div className="space-y-2">
                  {project.researchAreaIds.map((area) => (
                    <Link
                      key={area._id}
                      to={`/research/${area.slug}`}
                      className="block text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                    >
                      {area.title} →
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {project.teamIds?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <h3 className="font-bold text-base mb-3">Project Team</h3>
                <div className="space-y-2.5">
                  {project.teamIds.map((m) => (
                    <Link
                      key={m._id}
                      to={`/people/${m.slug}`}
                      className="block rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-3 hover:border-[var(--smile-green)] transition"
                    >
                      <div className="font-bold text-sm">{m.name}</div>
                      <div className="text-xs text-[var(--smile-soft)]">{m.designation}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {project.externalUrl && (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[var(--smile-green)] text-white font-semibold text-sm"
              >
                External Project Link <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </aside>
        </div>

        {project.diagramUrls?.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Diagrams &amp; Visuals</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.diagramUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--smile-line)] overflow-hidden bg-white p-2"
                >
                  <img
                    src={resolveAssetUrl(url)}
                    alt={`${project.title} diagram ${idx + 1}`}
                    className="w-full h-64 object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {project.publicationIds?.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Related Publications</h2>
            <ol className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
              {project.publicationIds.map((pub) => (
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
      </section>
    </>
  );
}

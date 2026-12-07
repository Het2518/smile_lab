import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

export function ResearchUnifiedPage() {
  const { bootstrap } = useBootstrap();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSlug, setActiveSlug] = useState(searchParams.get('area') || 'all');

  useEffect(() => {
    const paramArea = searchParams.get('area');
    if (paramArea) {
      setActiveSlug(paramArea);
    }
  }, [searchParams]);

  const { data: areas = [] } = useQuery({
    queryKey: ['research-areas'],
    queryFn: () => publicApi.getResearchAreas(),
    initialData: () => bootstrap?.researchAreas || [],
    initialDataUpdatedAt: 0,
    staleTime: 3 * 60 * 1000,
  });

  const { data: projectRes } = useQuery({
    queryKey: ['projects', { limit: 50 }],
    queryFn: () => publicApi.getProjects({ limit: 50 }),
    initialData: () => ({ data: bootstrap?.featuredProjects || [] }),
    initialDataUpdatedAt: 0,
    staleTime: 3 * 60 * 1000,
  });

  const projects = useMemo(() => (Array.isArray(projectRes?.data) ? projectRes.data : []), [projectRes]);

  const handleTabChange = (slug) => {
    setActiveSlug(slug);
    if (slug === 'all') {
      searchParams.delete('area');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ area: slug }, { replace: true });
    }
  };

  const visibleAreas = useMemo(() => {
    if (activeSlug === 'all') return areas;
    return areas.filter((a) => a.slug === activeSlug);
  }, [areas, activeSlug]);

  const projectsByArea = useMemo(() => {
    const map = new Map();
    areas.forEach((a) => map.set(String(a._id), []));

    const unassigned = [];
    projects.forEach((project) => {
      const areaRefs = Array.isArray(project.researchAreaIds) ? project.researchAreaIds : [];
      let matched = false;
      areaRefs.forEach((ref) => {
        const key = String(ref?._id || ref);
        if (map.has(key)) {
          map.get(key).push(project);
          matched = true;
        }
      });
      if (!matched) {
        unassigned.push(project);
      }
    });

    return { map, unassigned };
  }, [areas, projects]);

  return (
    <>
      <PageMeta
        title="Research & Projects"
        description="Research themes and active engineering projects at SMILE Lab across HAR, ECG biosignals, BCI, tiny object detection, and neural rehabilitation."
      />

      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Research &amp; Projects
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)] max-w-4xl">
            Research Themes &amp; Active Investigations
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--smile-soft)] leading-relaxed max-w-3xl">
            Our work bridges multimodal signal processing, wearable biosensing, brain-computer interfaces,
            explainable deep learning, and edge intelligence for clinical healthcare and real-world sensing.
          </p>

          {areas.length > 0 && (
            <nav
              aria-label="Research domain filter"
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--smile-line)]"
            >
              <button
                type="button"
                onClick={() => handleTabChange('all')}
                className={`pb-3 text-sm font-semibold transition border-b-2 -mb-[1px] cursor-pointer ${
                  activeSlug === 'all'
                    ? 'border-[var(--smile-rule)] text-[var(--smile-heading)]'
                    : 'border-transparent text-[var(--smile-muted)] hover:text-[var(--smile-heading)]'
                }`}
              >
                All Domains
              </button>
              {areas.map((area) => (
                <button
                  key={area._id}
                  type="button"
                  onClick={() => handleTabChange(area.slug)}
                  className={`pb-3 text-sm font-semibold transition border-b-2 -mb-[1px] cursor-pointer ${
                    activeSlug === area.slug
                      ? 'border-[var(--smile-rule)] text-[var(--smile-heading)]'
                      : 'border-transparent text-[var(--smile-muted)] hover:text-[var(--smile-heading)]'
                  }`}
                >
                  {area.shortTitle || area.title}
                </button>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="bg-[var(--smile-surface)] py-12 lg:py-16">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          {visibleAreas.length === 0 ? (
            <EmptyState
              title="No research themes found"
              description="Published research domains and projects will appear here once added."
            />
          ) : (
            <>
              {visibleAreas.map((area, index) => {
                const domainProjects = projectsByArea.map.get(String(area._id)) || [];
                const coverSrc = resolveAssetUrl(area.coverImageUrl);

                return (
                  <article
                    key={area._id}
                    className="border-t-2 border-[var(--smile-rule)] border border-[var(--smile-line)] bg-[var(--smile-bg)] px-6 sm:px-10 py-8"
                  >
                    <div
                      className={`grid grid-cols-1 gap-8 items-start ${
                        coverSrc ? 'lg:grid-cols-12' : ''
                      }`}
                    >
                      <div className={coverSrc ? 'lg:col-span-7' : 'max-w-4xl'}>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
                          Research Domain {String(index + 1).padStart(2, '0')}
                        </p>
                        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--smile-heading)]">
                          {area.title}
                        </h2>
                        <p className="mt-4 text-[15.5px] text-[var(--smile-ink)] leading-relaxed">
                          {area.introduction || area.summary}
                        </p>
                        {area.motivation && area.motivation !== area.introduction && (
                          <p className="mt-3 text-sm text-[var(--smile-soft)] leading-relaxed">
                            {area.motivation}
                          </p>
                        )}

                        {Array.isArray(area.objectives) && area.objectives.length > 0 && (
                          <div className="mt-5">
                            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--smile-heading)]">
                              Key Objectives
                            </h3>
                            <ul className="mt-2.5 space-y-1.5 text-sm text-[var(--smile-soft)] list-disc pl-5">
                              {area.objectives.map((obj, idx) => (
                                <li key={idx}>{obj}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {Array.isArray(area.keywords) && area.keywords.length > 0 && (
                          <p className="mt-5 text-xs text-[var(--smile-muted)]">
                            <span className="font-semibold text-[var(--smile-heading)]">Focus areas:</span>{' '}
                            {area.keywords.join(' · ')}
                          </p>
                        )}
                      </div>

                      {coverSrc && (
                        <figure className="lg:col-span-5 flex flex-col items-center lg:items-end">
                          <img
                            src={coverSrc}
                            alt={area.title}
                            loading="lazy"
                            className="w-auto max-w-full max-h-[360px] rounded border border-[var(--smile-line)] block"
                          />
                          {area.shortTitle && (
                            <figcaption className="mt-2 text-xs text-[var(--smile-muted)]">
                              {area.shortTitle} — SMILE Laboratory
                            </figcaption>
                          )}
                        </figure>
                      )}
                    </div>

                    {domainProjects.length > 0 && (
                      <div className="mt-8 pt-6 border-t border-[var(--smile-line)]">
                        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--smile-heading)]">
                          Projects under {area.shortTitle || area.title} ({domainProjects.length})
                        </h3>

                        <div className="mt-4 divide-y divide-[var(--smile-line-subtle)]">
                          {domainProjects.map((project) => {
                            const projCover = resolveAssetUrl(project.coverImageUrl);
                            return (
                              <div
                                key={project._id}
                                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
                              >
                                <div className="md:col-span-2 pt-0.5">
                                  <span
                                    className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
                                      project.status === 'ongoing'
                                        ? 'text-[var(--smile-green-text)]'
                                        : 'text-[var(--smile-muted)]'
                                    }`}
                                  >
                                    {project.status || 'ongoing'}
                                  </span>
                                </div>

                                <div className={projCover ? 'md:col-span-7' : 'md:col-span-10'}>
                                  <h4 className="font-display text-lg font-bold text-[var(--smile-heading)]">
                                    {project.title}
                                  </h4>
                                  <p className="mt-1.5 text-sm text-[var(--smile-soft)] leading-relaxed">
                                    {project.overview || project.problemStatement}
                                  </p>

                                  {project.methodology && (
                                    <p className="mt-2 text-xs text-[var(--smile-muted)] leading-relaxed">
                                      <span className="font-semibold text-[var(--smile-ink)]">Methodology:</span>{' '}
                                      {project.methodology}
                                    </p>
                                  )}

                                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--smile-muted)]">
                                    {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                                      <span>
                                        <span className="font-semibold text-[var(--smile-ink)]">Methods:</span>{' '}
                                        {project.technologies.join(', ')}
                                      </span>
                                    )}
                                    {project.externalUrl && (
                                      <a
                                        href={project.externalUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-semibold text-[var(--smile-green-text)] hover:underline underline-offset-2"
                                      >
                                        Reference ↗
                                      </a>
                                    )}
                                  </div>
                                </div>

                                {projCover && (
                                  <div className="md:col-span-3 flex md:justify-end">
                                    <img
                                      src={projCover}
                                      alt={project.title}
                                      loading="lazy"
                                      className="w-auto max-w-full max-h-40 rounded border border-[var(--smile-line)] block"
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              {activeSlug === 'all' && projectsByArea.unassigned.length > 0 && (
                <article className="border-t-2 border-[var(--smile-green)] border border-[var(--smile-line)] bg-[var(--smile-bg)] px-6 sm:px-10 py-8">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
                    Additional Investigations
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--smile-heading)]">
                    Cross-Disciplinary Projects
                  </h2>
                  <div className="mt-5 divide-y divide-[var(--smile-line-subtle)]">
                    {projectsByArea.unassigned.map((project) => (
                      <div key={project._id} className="py-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-[var(--smile-heading)]">
                            {project.title}
                          </h3>
                          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--smile-muted)]">
                            {project.status || 'ongoing'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-[var(--smile-soft)] leading-relaxed">
                          {project.overview || project.problemStatement}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

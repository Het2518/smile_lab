import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Brain,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Footprints,
  HeartPulse,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const THEME_ICONS = {
  footprints: Footprints,
  activity: Activity,
  brain: Brain,
  'scan-line': ScanLine,
  'heart-pulse': HeartPulse,
  'shield-check': ShieldCheck,
};

function DomainVisual({ slug, title, imageUrl }) {
  if (imageUrl) {
    return (
      <img
        src={resolveAssetUrl(imageUrl)}
        alt={title}
        loading="lazy"
        className="w-full h-56 object-cover rounded-xl border border-[var(--smile-line)]"
      />
    );
  }

  // Genuine topic-specific scientific diagrams when photo is unavailable
  if (slug.includes('ecg')) {
    return (
      <div className="rounded-xl border border-[#1b3373] bg-[#06122e] p-4 text-white">
        <div className="text-[11px] text-[#8fa3d6] mb-2 font-semibold uppercase tracking-wider">
          ECG Waveform Reconstruction · Lead II Signal Pipeline
        </div>
        <svg viewBox="0 0 360 90" className="w-full h-24" role="img" aria-label="ECG waveform diagram">
          <path
            d="M0 55 L45 55 L54 45 L62 55 L75 55 L82 62 L90 14 L98 76 L106 55 L125 55 Q138 38 152 55 L195 55 L204 45 L212 55 L225 55 L232 62 L240 14 L248 76 L256 55 L275 55 Q288 38 302 55 L360 55"
            fill="none"
            stroke="#5bb02a"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <line x1="0" y1="55" x2="360" y2="55" stroke="#18306a" strokeDasharray="3 3" />
        </svg>
      </div>
    );
  }

  if (slug.includes('tiny-object')) {
    return (
      <div className="rounded-xl border border-[#1b3373] bg-[#06122e] p-4 text-white">
        <div className="text-[11px] text-[#8fa3d6] mb-2 font-semibold uppercase tracking-wider">
          Multi-Scale Feature Pyramid · Small ROI Localization
        </div>
        <svg viewBox="0 0 360 90" className="w-full h-24" role="img" aria-label="Tiny object detection ROI diagram">
          <rect x="12" y="14" width="66" height="62" rx="4" fill="#0f2559" stroke="#31529e" />
          <rect x="96" y="22" width="50" height="46" rx="4" fill="#0f2559" stroke="#31529e" />
          <rect x="164" y="30" width="34" height="30" rx="4" fill="#0f2559" stroke="#31529e" />
          <path d="M78 45 L94 45 M146 45 L162 45 M198 45 L224 45" stroke="#7fd8ff" strokeWidth="1.5" />
          <rect x="232" y="14" width="114" height="62" rx="6" fill="#0b1d47" stroke="#5bb02a" strokeWidth="1.5" />
          <rect x="268" y="34" width="14" height="14" fill="none" stroke="#5bb02a" strokeWidth="2" />
          <rect x="306" y="48" width="12" height="12" fill="none" stroke="#7fd8ff" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (slug.includes('brain-computer') || slug.includes('bci')) {
    return (
      <div className="rounded-xl border border-[#1b3373] bg-[#06122e] p-4 text-white">
        <div className="text-[11px] text-[#8fa3d6] mb-2 font-semibold uppercase tracking-wider">
          Motor Imagery EEG · Mu/Beta Rhythm Representation
        </div>
        <svg viewBox="0 0 360 90" className="w-full h-24" role="img" aria-label="EEG motor imagery spectrum">
          <path
            d="M0 32 Q30 12 60 32 T120 32 T180 32 T240 32 T300 32 T360 32"
            fill="none"
            stroke="#7fd8ff"
            strokeWidth="2"
          />
          <path
            d="M0 64 Q18 46 36 64 T72 64 T108 64 T144 64 T180 64 T216 64 T252 64 T288 64 T324 64 T360 64"
            fill="none"
            stroke="#5bb02a"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#1b3373] bg-[#06122e] p-4 text-white">
      <div className="text-[11px] text-[#8fa3d6] mb-2 font-semibold uppercase tracking-wider">
        Multi-Channel sEMG &amp; Gait Telemetry Analysis
      </div>
      <svg viewBox="0 0 360 90" className="w-full h-24" role="img" aria-label="sEMG burst signal diagram">
        <polyline
          points="0,45 18,44 26,25 32,68 38,18 44,72 50,28 58,46 110,45 118,22 126,70 132,16 140,74 148,30 156,45 220,45 228,26 234,66 242,20 248,70 256,32 264,45 360,45"
          fill="none"
          stroke="#7fd8ff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function ResearchUnifiedPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSlug, setSelectedSlug] = useState(searchParams.get('area') || 'all');

  useEffect(() => {
    const param = searchParams.get('area');
    if (param) setSelectedSlug(param);
  }, [searchParams]);

  const areasQuery = useQuery({
    queryKey: ['research-areas'],
    queryFn: () => publicApi.getResearchAreas(),
  });
  const projectsQuery = useQuery({
    queryKey: ['projects-all'],
    queryFn: () => publicApi.getProjects({ limit: 50 }),
  });

  if (areasQuery.isLoading || projectsQuery.isLoading) return <PageSkeleton />;

  const areas = areasQuery.data || [];
  const projects = projectsQuery.data?.data || [];

  const handleFilter = (slug) => {
    setSelectedSlug(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('area');
    else next.set('area', slug);
    setSearchParams(next, { replace: true });
  };

  const visibleAreas =
    selectedSlug === 'all' ? areas : areas.filter((a) => a.slug === selectedSlug);

  return (
    <>
      <PageMeta
        title="Research & Projects"
        description="Unified research themes and laboratory projects at SMILE Lab: Human Activity Recognition (HAR), ECG & Biomedical Signal Processing, Brain-Computer Interface (BCI), and Tiny Object Detection."
      />
      <section className="w-full bg-[var(--smile-navy)] text-white py-12 px-4 sm:px-8 lg:px-14">
        <h1 className="text-3xl sm:text-5xl font-extrabold">Research &amp; Projects</h1>
        <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
          Unified research themes and active projects across Human Activity Recognition (HAR), ECG &amp; Biomedical Signal Processing, Brain-Computer Interfaces (BCI), Tiny Object Detection, and Neural Rehabilitation.
        </p>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-14 py-10 space-y-10">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Research themes filter">
          <button
            type="button"
            onClick={() => handleFilter('all')}
            aria-pressed={selectedSlug === 'all'}
            className={`min-h-[42px] px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${
              selectedSlug === 'all'
                ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                : 'border-[var(--smile-line)] bg-[var(--smile-bg)] hover:border-[var(--smile-green)]'
            }`}
          >
            All Domains ({areas.length})
          </button>
          {areas.map((area) => (
            <button
              key={area._id}
              type="button"
              onClick={() => handleFilter(area.slug)}
              aria-pressed={selectedSlug === area.slug}
              className={`min-h-[42px] px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                selectedSlug === area.slug
                  ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                  : 'border-[var(--smile-line)] bg-[var(--smile-bg)] hover:border-[var(--smile-green)]'
              }`}
            >
              {area.shortTitle || area.title}
            </button>
          ))}
        </div>

        {visibleAreas.length === 0 ? (
          <EmptyState title="No matching research themes found" />
        ) : (
          <div className="space-y-12">
            {visibleAreas.map((area) => {
              const Icon = THEME_ICONS[area.iconKey] || Activity;
              const areaProjects = projects.filter((p) =>
                (p.researchAreaIds || []).some((ra) =>
                  (typeof ra === 'string' ? ra : ra._id) === area._id,
                ),
              );

              return (
                <article
                  key={area._id}
                  className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6 sm:p-8 space-y-8"
                >
                  {/* Research Theme Header */}
                  <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-8 items-start">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-11 h-11 rounded-xl bg-[var(--smile-navy)] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5 text-[#5bb02a]" />
                        </div>
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--smile-green-text)]">
                            Research Theme
                          </span>
                          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                            {area.title}
                          </h2>
                        </div>
                      </div>

                      <p className="text-sm sm:text-base text-[var(--smile-soft)] leading-relaxed">
                        {area.summary}
                      </p>
                      {area.motivation && (
                        <p className="text-sm text-[var(--smile-soft)] mt-3 leading-relaxed">
                          <strong className="text-[var(--smile-ink)]">Motivation: </strong>
                          {area.motivation}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                        {area.objectives?.length > 0 && (
                          <div className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-4">
                            <h3 className="font-bold text-sm mb-2">Objectives</h3>
                            <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--smile-soft)]">
                              {area.objectives.map((o, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-[var(--smile-green)] shrink-0 mt-0.5" />
                                  <span>{o}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {area.methodologies?.length > 0 && (
                          <div className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-4">
                            <h3 className="font-bold text-sm mb-2">Methodologies</h3>
                            <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-[var(--smile-soft)]">
                              {area.methodologies.map((m, i) => (
                                <li key={i}>{m}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <DomainVisual
                        slug={area.slug}
                        title={area.title}
                        imageUrl={area.coverImageUrl}
                      />
                      {area.keywords?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {area.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="text-xs px-2.5 py-1 rounded-full bg-[#5bb02a]/12 text-[var(--smile-green-text)] font-medium"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Individual Projects under this Research Theme */}
                  {areaProjects.length > 0 && (
                    <div className="pt-6 border-t border-[var(--smile-line)] space-y-4">
                      <h3 className="font-display font-bold text-lg flex items-center gap-2">
                        <FlaskConical className="w-5 h-5 text-[var(--smile-green)]" />
                        Individual Projects ({areaProjects.length})
                      </h3>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {areaProjects.map((proj) => (
                          <div
                            key={proj._id}
                            className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-5 flex flex-col justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span
                                  className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                    proj.status === 'ongoing'
                                      ? 'bg-[#e8f4df] text-[#2f7d12]'
                                      : 'bg-slate-200 text-slate-800'
                                  }`}
                                >
                                  {proj.status}
                                </span>
                                {proj.externalUrl && (
                                  <a
                                    href={proj.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--smile-green-text)] hover:underline"
                                  >
                                    Project Link <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>

                              {proj.coverImageUrl && (
                                <img
                                  src={resolveAssetUrl(proj.coverImageUrl)}
                                  alt={proj.title}
                                  loading="lazy"
                                  className="w-full h-44 object-cover rounded-lg mb-3 border border-[var(--smile-line)]"
                                />
                              )}

                              <h4 className="font-display font-bold text-base sm:text-lg leading-snug">
                                {proj.title}
                              </h4>
                              <p className="text-xs sm:text-sm text-[var(--smile-soft)] mt-1.5 leading-relaxed">
                                {proj.overview}
                              </p>

                              {proj.outcomes?.length > 0 && (
                                <ul className="mt-3 text-xs text-[var(--smile-soft)] list-disc pl-4 space-y-1">
                                  {proj.outcomes.slice(0, 2).map((out, i) => (
                                    <li key={i}>{out}</li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            {proj.technologies?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[var(--smile-line)]">
                                {proj.technologies.map((tech) => (
                                  <span
                                    key={tech}
                                    className="text-[11px] px-2 py-0.5 rounded bg-[var(--smile-surface)] border border-[var(--smile-line)]"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

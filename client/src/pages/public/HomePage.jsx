import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Brain,
  Cpu,
  ExternalLink,
  Footprints,
  HeartPulse,
  Mail,
  ScanLine,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BiosignalMonitor } from '../../components/BiosignalMonitor.jsx';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';

const AREA_ICONS = {
  activity: Activity,
  brain: Brain,
  footprints: Footprints,
  cpu: Cpu,
  'heart-pulse': HeartPulse,
  'scan-line': ScanLine,
  'shield-check': ShieldCheck,
  bot: Bot,
};

function getInitials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function getDaysRemainingLabel(isoDate) {
  if (!isoDate) return 'Open';
  const target = new Date(isoDate);
  const diff = Math.ceil((target.getTime() - Date.now()) / 86400000);
  if (Number.isNaN(diff)) return 'Apply';
  if (diff > 1) return `${diff} days left`;
  if (diff === 1) return 'Last day';
  return 'Closed';
}

export function HomePage() {
  const { bootstrap, isLoading } = useBootstrap();

  if (isLoading || !bootstrap) {
    return <PageSkeleton />;
  }

  const {
    settings,
    sections = [],
    researchAreas = [],
    featuredProjects = [],
    featuredPublications = [],
    featuredPatents = [],
    researchers = [],
    latestNews = [],
    galleryMedia = [],
    stats = {},
  } = bootstrap;

  const pi = researchers.find((r) => r.category === 'faculty') || researchers[0];
  const mtechAndOthers = researchers.filter((r) => r.category !== 'faculty');
  const patents = featuredPatents.length
    ? featuredPatents
    : featuredPublications.filter((p) => p.category === 'Patent');
  const opening = settings?.openingBanner;

  const renderSection = (section) => {
    const bgClass =
      section.backgroundStyle === 'navy'
        ? 'bg-[var(--smile-navy)] text-white'
        : section.backgroundStyle === 'alt'
          ? 'bg-[var(--smile-surface)] border-y border-[var(--smile-line)]'
          : 'bg-[var(--smile-bg)]';

    switch (section.sectionType) {
      case 'hero': {
        const hero = settings?.hero || {};
        return (
          <section key={section._id || section.key} className="bg-[var(--smile-navy)] text-white pt-10 sm:pt-14 pb-0 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-6 lg:gap-12 items-end mb-8">
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-[#9be06a] mb-4">
                    {hero.subheading || settings?.tagline}
                  </span>
                  <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.06] text-white">
                    {hero.heading || settings?.labName}
                  </h1>
                </div>
                <div>
                  <p className="text-[#d4ddf5] text-base sm:text-lg leading-relaxed mb-5">
                    {hero.description}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={hero.primaryCtaHref || '/contact'}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[var(--smile-green)] hover:opacity-95 text-white font-semibold text-sm transition"
                    >
                      {hero.primaryCtaLabel || 'Join the lab'}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={hero.secondaryCtaHref || '/publications'}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg border border-[#4a64a8] hover:bg-[#18306a] text-white font-semibold text-sm transition"
                    >
                      {hero.secondaryCtaLabel || 'Read our work'}
                    </Link>
                  </div>
                </div>
              </div>

              {hero.monitorEnabled !== false ? (
                <BiosignalMonitor />
              ) : hero.heroImageUrl ? (
                <div className="rounded-t-2xl overflow-hidden border border-b-0 border-[#213a78] max-h-[380px]">
                  <img
                    src={resolveAssetUrl(hero.heroImageUrl)}
                    alt={hero.heading}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}
            </div>
          </section>
        );
      }

      case 'stats': {
        const statCards = [
          { label: 'Publications & Patents', value: `${stats.totalPublications || 0}` },
          { label: 'Journal Articles', value: `${stats.journalArticles || 0}` },
          { label: 'Conference Papers', value: `${stats.conferencePapers || 0}` },
          { label: 'Active & Past Projects', value: `${stats.activeProjects || 0}` },
          { label: 'Research Team', value: `${stats.teamMembers || 0}` },
        ];
        return (
          <section key={section._id || section.key} className={`${bgClass} py-10 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {statCards.map((st) => (
                  <div
                    key={st.label}
                    className="border-l-4 border-[var(--smile-green)] pl-4 py-1"
                  >
                    <div className="font-display font-extrabold text-3xl sm:text-4xl">{st.value}</div>
                    <div className="text-xs sm:text-sm text-[var(--smile-soft)] mt-1">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'research_areas': {
        const items = researchAreas.slice(0, section.maxItems || 8);
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold">{section.title}</h2>
                  {section.subtitle && (
                    <p className="text-[var(--smile-soft)] mt-2 max-w-2xl text-base sm:text-lg">
                      {section.subtitle}
                    </p>
                  )}
                </div>
                {section.ctaHref && (
                  <Link
                    to={section.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                  >
                    {section.ctaLabel || 'Explore research'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {items.map((area) => {
                  const Icon = AREA_ICONS[area.iconKey] || Activity;
                  return (
                    <Link
                      key={area._id}
                      to={`/research/${area.slug}`}
                      className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-6 hover:border-[var(--smile-green)] hover:shadow-md transition flex flex-col"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[var(--smile-navy)] flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-[#5bb02a]" />
                      </div>
                      <h3 className="text-lg font-bold group-hover:text-[var(--smile-green-text)] transition">
                        {area.title}
                      </h3>
                      <p className="text-sm text-[var(--smile-soft)] mt-2 flex-1 leading-relaxed">
                        {area.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {(area.keywords || []).slice(0, 3).map((kw) => (
                          <span
                            key={kw}
                            className="text-xs px-2.5 py-0.5 rounded-full bg-[#5bb02a]/12 text-[var(--smile-green-text)] font-medium"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }

      case 'faculty_spotlight': {
        if (!pi) return null;
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h2 className="text-3xl sm:text-4xl font-extrabold">{section.title}</h2>
                {section.subtitle && (
                  <p className="text-[var(--smile-soft)] mt-2 text-base">{section.subtitle}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[210px_1.3fr_0.9fr] gap-8 items-start">
                <div className="w-44 sm:w-48 aspect-[4/5] rounded-2xl bg-[var(--smile-navy)] overflow-hidden relative shadow-[0_0_0_1px_var(--smile-line),inset_0_-5px_0_var(--smile-green)]">
                  {pi.photoUrl ? (
                    <img
                      src={resolveAssetUrl(pi.photoUrl)}
                      alt={pi.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-display font-extrabold text-5xl">
                      {getInitials(pi.name)}
                    </div>
                  )}
                  <span className="absolute inset-x-0 bottom-0 h-1.5 bg-[var(--smile-green)]" />
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold">{pi.name}</h3>
                  <p className="text-[var(--smile-green-text)] font-semibold text-sm sm:text-base mt-1 mb-4">
                    {pi.designation} · {pi.affiliation}
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line mb-5">
                    {pi.biography || pi.shortBio}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/people/${pi.slug}`}
                      className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95 transition"
                    >
                      Full academic profile
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {pi.email && (
                      <a
                        href={`mailto:${pi.email}`}
                        className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] font-semibold text-sm hover:border-[var(--smile-green)] transition"
                      >
                        <Mail className="w-4 h-4" />
                        Email
                      </a>
                    )}
                    {pi.links?.googleScholar && (
                      <a
                        href={pi.links.googleScholar}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] font-semibold text-sm hover:border-[var(--smile-green)] transition"
                      >
                        Google Scholar
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <ul className="space-y-3 md:col-span-2 lg:col-span-1">
                  <li className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-4 text-sm">
                    <strong className="block font-display text-xs uppercase tracking-wider text-[var(--smile-soft)] mb-1">
                      Expertise
                    </strong>
                    <span>{(pi.researchInterests || []).slice(0, 6).join(', ')}</span>
                  </li>
                  {pi.teaching?.length > 0 && (
                    <li className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-4 text-sm">
                      <strong className="block font-display text-xs uppercase tracking-wider text-[var(--smile-soft)] mb-1">
                        Teaching at DAU
                      </strong>
                      <span>{pi.teaching.join('; ')}</span>
                    </li>
                  )}
                  {pi.office && (
                    <li className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-4 text-sm">
                      <strong className="block font-display text-xs uppercase tracking-wider text-[var(--smile-soft)] mb-1">
                        Office
                      </strong>
                      <span>{pi.office}</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </section>
        );
      }

      case 'featured_projects': {
        const items = featuredProjects.slice(0, section.maxItems || 4);
        if (items.length === 0) return null;
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold">{section.title}</h2>
                  {section.subtitle && (
                    <p className="text-[var(--smile-soft)] mt-2 max-w-2xl">{section.subtitle}</p>
                  )}
                </div>
                <Link
                  to={section.ctaHref || '/projects'}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                >
                  {section.ctaLabel || 'All projects'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {items.map((proj) => (
                  <Link
                    key={proj._id}
                    to={`/projects/${proj.slug}`}
                    className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-6 hover:border-[var(--smile-green)] hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            proj.status === 'ongoing'
                              ? 'bg-[#e8f4df] text-[#2f7d12]'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {proj.status}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold group-hover:text-[var(--smile-green-text)] transition">
                        {proj.title}
                      </h3>
                      <p className="text-sm text-[var(--smile-soft)] mt-2 line-clamp-3">
                        {proj.overview}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-[var(--smile-line)]">
                      {(proj.technologies || []).slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="text-xs px-2.5 py-0.5 rounded-md bg-[var(--smile-surface)] border border-[var(--smile-line)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'featured_publications': {
        const items = featuredPublications
          .filter((p) => p.category !== 'Patent')
          .slice(0, section.maxItems || 6);
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold">{section.title}</h2>
                  {section.subtitle && (
                    <p className="text-[var(--smile-soft)] mt-2 max-w-2xl">{section.subtitle}</p>
                  )}
                </div>
                <Link
                  to={section.ctaHref || '/publications'}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                >
                  {section.ctaLabel || 'Browse repository'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <div className="border-l-4 border-[var(--smile-green)] pl-3">
                  <div className="font-display font-extrabold text-3xl">
                    {stats.totalPublications || 0}
                  </div>
                  <div className="text-xs text-[var(--smile-soft)]">Indexed outputs</div>
                </div>
                <div className="border-l-4 border-[var(--smile-green)] pl-3">
                  <div className="font-display font-extrabold text-3xl">
                    {stats.journalArticles || 0}
                  </div>
                  <div className="text-xs text-[var(--smile-soft)]">Journal articles</div>
                </div>
                <div className="border-l-4 border-[var(--smile-green)] pl-3">
                  <div className="font-display font-extrabold text-3xl">
                    {stats.conferencePapers || 0}
                  </div>
                  <div className="text-xs text-[var(--smile-soft)]">Conference papers</div>
                </div>
                <div className="border-l-4 border-[var(--smile-green)] pl-3">
                  <div className="font-display font-extrabold text-3xl">{stats.patents || 0}</div>
                  <div className="text-xs text-[var(--smile-soft)]">Patents filed/granted</div>
                </div>
              </div>

              <ol className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
                {items.map((pub) => (
                  <li
                    key={pub._id}
                    className="py-4 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-2 sm:gap-4"
                  >
                    <div className="text-xs font-semibold text-[var(--smile-soft)]">
                      <span>{pub.category}</span>
                      {pub.year && (
                        <span className="sm:block text-[var(--smile-green-text)] ml-2 sm:ml-0 font-bold">
                          {pub.year}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-display font-semibold text-base leading-snug">
                        {pub.title}
                      </div>
                      <div className="text-sm text-[var(--smile-soft)] mt-1">
                        {(pub.authors || []).join(', ')}
                      </div>
                      <div className="text-sm italic text-[var(--smile-soft)]">{pub.venue}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      }

      case 'team_preview': {
        const members = mtechAndOthers.slice(0, section.maxItems || 6);
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold">{section.title}</h2>
                  {section.subtitle && (
                    <p className="text-[var(--smile-soft)] mt-2">{section.subtitle}</p>
                  )}
                </div>
                <Link
                  to={section.ctaHref || '/people'}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                >
                  {section.ctaLabel || 'Meet the team'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {members.map((m) => (
                  <Link
                    key={m._id}
                    to={`/people/${m.slug}`}
                    className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5 flex items-center gap-4 hover:border-[var(--smile-green)] transition"
                  >
                    {m.photoUrl ? (
                      <img
                        src={resolveAssetUrl(m.photoUrl)}
                        alt={m.name}
                        className="w-16 h-16 rounded-full object-cover shrink-0 border-2 border-[var(--smile-green)]"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-[var(--smile-navy)] text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0 shadow-[inset_0_-4px_0_var(--smile-green)]">
                        {getInitials(m.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-bold text-base truncate group-hover:text-[var(--smile-green-text)]">
                        {m.name}
                      </h3>
                      <p className="text-xs font-semibold text-[var(--smile-green-text)]">
                        {m.designation}
                      </p>
                      {m.researchInterests?.length > 0 && (
                        <p className="text-xs text-[var(--smile-soft)] truncate mt-1">
                          {m.researchInterests.slice(0, 2).join(' · ')}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'highlights_gallery': {
        if (galleryMedia.length === 0) return null;
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6 overflow-hidden`}>
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold mb-2">{section.title}</h2>
              {section.subtitle && (
                <p className="text-[var(--smile-soft)] mb-6">{section.subtitle}</p>
              )}

              <div className="smile-marquee overflow-hidden">
                <div className="smile-marquee-track">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex gap-4 flex-none" aria-hidden={dup === 1}>
                      {galleryMedia.map((img) => (
                        <figure
                          key={`${dup}-${img._id}`}
                          className="w-[260px] sm:w-[340px] flex-none rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-bg)] overflow-hidden"
                        >
                          <img
                            src={resolveAssetUrl(img.url)}
                            alt={img.altText || img.caption}
                            loading="lazy"
                            className="w-full h-52 sm:h-60 object-cover object-[center_30%]"
                          />
                          <figcaption className="p-3.5 text-xs sm:text-sm text-[var(--smile-soft)] leading-snug">
                            {img.caption || img.altText}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'news_and_patents': {
        const newsList = latestNews.slice(0, section.maxItems || 6);
        return (
          <section key={section._id || section.key} className={`${bgClass} py-14 sm:py-16 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-[var(--smile-green)]" />
                    Latest News
                  </h2>
                  <Link
                    to="/news"
                    className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                  >
                    All updates →
                  </Link>
                </div>
                <ul className="divide-y divide-[var(--smile-line)]">
                  {newsList.map((n) => (
                    <li key={n._id} className="py-3.5 grid grid-cols-[72px_1fr] gap-3">
                      <span className="font-display font-extrabold text-sm text-[var(--smile-green-text)]">
                        {n.dateLabel}
                      </span>
                      <div>
                        <Link
                          to={`/news#${n.slug}`}
                          className="font-semibold text-sm hover:text-[var(--smile-green-text)]"
                        >
                          {n.title}
                        </Link>
                        <p className="text-xs text-[var(--smile-soft)] mt-0.5 line-clamp-2">
                          {n.summary}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
                    <Award className="w-6 h-6 text-[var(--smile-green)]" />
                    Patents
                  </h2>
                  <Link
                    to="/publications?category=Patent"
                    className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
                  >
                    View patents →
                  </Link>
                </div>
                <ul className="divide-y divide-[var(--smile-line)]">
                  {patents.slice(0, 5).map((p) => (
                    <li key={p._id} className="py-3.5 grid grid-cols-[72px_1fr] gap-3">
                      <span className="font-display font-extrabold text-sm text-[var(--smile-green-text)]">
                        {p.year || '2023'}
                      </span>
                      <div>
                        <div className="font-semibold text-sm">{p.title}</div>
                        <div className="text-xs text-[var(--smile-soft)] mt-0.5">
                          {p.venue}
                          {p.patentStatus ? ` · ${p.patentStatus}` : ''}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      }

      case 'openings_cta': {
        return (
          <section key={section._id || section.key} className="bg-[var(--smile-navy)] text-white py-14 sm:py-16 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto space-y-10">
              {opening?.isActive && (
                <article className="bg-white text-[#0d1530] rounded-2xl p-6 sm:p-8 shadow-xl border-t-[6px] border-[var(--smile-green)]">
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                    <div>
                      <span className="inline-block bg-[#e8f4df] text-[#2f7d12] font-bold text-xs px-3 py-1 rounded-full">
                        {opening.badge || 'Current opening'}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e] mt-2">
                        {opening.title}
                      </h2>
                      <p className="text-sm text-[#4a5677] mt-1">{opening.subtitle}</p>
                    </div>
                    <div className="bg-[#0b2a5e] text-white rounded-xl px-5 py-3 text-center">
                      <b className="block font-display text-xl text-[#9be06a]">
                        {getDaysRemainingLabel(opening.deadlineIso)}
                      </b>
                      <span className="text-xs text-[#cfd9f5]">{opening.deadlineText}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 mb-6">
                    <div>
                      <p className="text-sm sm:text-base text-[#1d2b55] mb-3">
                        {opening.description}
                      </p>
                      <h3 className="text-sm font-bold text-[#0b2a5e] mb-2">Research areas</h3>
                      <ul className="list-disc pl-5 text-sm space-y-1 text-[#0d1530]">
                        {(opening.researchAreas || []).map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-sm">
                      <div className="bg-[#f3f5fb] rounded-xl p-3">
                        <dt className="text-xs font-semibold text-[#4a5677]">Open positions</dt>
                        <dd className="font-semibold mt-0.5">{opening.positions}</dd>
                      </div>
                      <div className="bg-[#f3f5fb] rounded-xl p-3">
                        <dt className="text-xs font-semibold text-[#4a5677]">Faculty mentor</dt>
                        <dd className="font-semibold mt-0.5">{opening.mentor}</dd>
                      </div>
                      <div className="bg-[#f3f5fb] rounded-xl p-3 sm:col-span-2 lg:col-span-1">
                        <dt className="text-xs font-semibold text-[#4a5677]">Stipend</dt>
                        <dd className="font-semibold mt-0.5">{opening.stipend}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {opening.applyUrl && (
                      <a
                        href={opening.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95"
                      >
                        Apply now
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg border border-[#c9d2e8] text-[#0b2a5e] font-semibold text-sm hover:bg-[#f3f5fb]"
                    >
                      Inquire with SMILE Lab
                    </Link>
                  </div>
                </article>
              )}

              <div>
                <h2 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
                  <Users className="w-7 h-7 text-[#9be06a]" />
                  {section.title}
                </h2>
                <p className="text-[#c9d4f2] max-w-2xl mt-2 mb-6">
                  We welcome curious students who want their code and research to matter for patients. A background in electronics, computer science, biomedical engineering, or related disciplines is a strong start.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      t: 'PhD',
                      d: "Apply through DAU's PhD admissions and mention SMILe Lab in your research statement.",
                    },
                    {
                      t: 'M.Tech / M.Sc',
                      d: 'Thesis projects in biosignal AI, medical imaging, and rehabilitation robotics.',
                    },
                    {
                      t: 'B.Tech Projects',
                      d: 'DAU undergraduates can take semester projects and summer research with the lab.',
                    },
                    {
                      t: 'Collaborations',
                      d: 'Reach out via our Contact page to discuss clinical or academic partnerships.',
                    },
                  ].map((card) => (
                    <div
                      key={card.t}
                      className="rounded-xl bg-[#112a62] border border-[#26438a] p-5"
                    >
                      <h3 className="font-bold text-lg text-white">{card.t}</h3>
                      <p className="text-sm text-[#c9d4f2] mt-1.5">{card.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      }

      default:
        return (
          <section key={section._id || section.key} className={`${bgClass} py-12 px-4 sm:px-6`}>
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl font-extrabold">{section.title}</h2>
              {section.subtitle && (
                <p className="text-[var(--smile-soft)] mt-2">{section.subtitle}</p>
              )}
              {section.customContent && (
                <div className="mt-4 prose max-w-none text-sm sm:text-base whitespace-pre-line">
                  {section.customContent}
                </div>
              )}
            </div>
          </section>
        );
    }
  };

  return (
    <>
      <PageMeta />
      {sections.map(renderSection)}
    </>
  );
}

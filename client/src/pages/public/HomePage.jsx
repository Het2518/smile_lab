import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  ExternalLink,
  Eye,
  Footprints,
  HeartPulse,
  Mail,
  Pause,
  Play,
  ScanLine,
  ShieldCheck,
  Target,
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
};

const DEFAULT_SLIDES = [
  {
    imageUrl: '/uploads/seed/g3.jpg',
    title: 'AI for Healthcare, Biosignals & Rehabilitation',
    caption: '47th IEEE EMBS International Conference (EMBC 2025), Copenhagen, Denmark',
    ctaLabel: 'Explore Research & Projects',
    ctaHref: '/research',
  },
  {
    imageUrl: '/uploads/seed/g5.jpg',
    title: 'Brain-Computer Interfaces & Wearable Sensing',
    caption: 'Evaluating wearable EEG and multi-channel neuromuscular telemetry systems',
    ctaLabel: 'View Open Positions',
    ctaHref: '/openings',
  },
  {
    imageUrl: '/uploads/seed/g4.jpg',
    title: 'International Research Collaboration',
    caption: 'SMILE Lab with international biomedical engineering researchers at IEEE EMBC 2025',
    ctaLabel: 'Meet Our Team',
    ctaHref: '/people',
  },
  {
    imageUrl: '/uploads/seed/g1.jpg',
    title: 'National AI & Computational Thinking Initiatives',
    caption: 'Launch of the CT & AI Curriculum for Classes III–VIII, Vigyan Bhawan, New Delhi',
    ctaLabel: 'Latest News',
    ctaHref: '/news',
  },
  {
    imageUrl: '/uploads/seed/g2.jpg',
    title: 'Translational Biomedical Publications',
    caption: 'Connecting academic signal intelligence with clinical diagnostics and rehabilitation',
    ctaLabel: 'Browse Publications',
    ctaHref: '/publications',
  },
];

function getInitials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function HomePage() {
  const { bootstrap, isLoading } = useBootstrap();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const settings = bootstrap?.settings;
  const hero = settings?.hero || {};
  const slides = hero.slides?.length > 0 ? hero.slides : DEFAULT_SLIDES;

  useEffect(() => {
    if (paused || slides.length <= 1) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  if (isLoading || !bootstrap) {
    return <PageSkeleton />;
  }

  const {
    researchAreas = [],
    featuredPublications = [],
    researchers = [],
    latestNews = [],
    stats = {},
  } = bootstrap;

  const about = settings?.about || {};
  const pi = researchers.find((r) => r.category === 'faculty') || researchers[0];
  const currentSlide = slides[slideIdx % slides.length] || slides[0];
  const announcements = latestNews.filter((n) => n.type === 'announcement').slice(0, 4);
  const achievements = latestNews
    .filter((n) => ['achievement', 'award'].includes(n.type))
    .slice(0, 4);
  const opening = settings?.openingBanner;

  const goPrev = () => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setSlideIdx((prev) => (prev + 1) % slides.length);

  return (
    <>
      <PageMeta />

      {/* 1. FULL-WIDTH HERO IMAGE SLIDESHOW (Raman Lab Reference) */}
      <section
        aria-label="SMILE Lab Showcase Slideshow"
        className="relative w-full h-[460px] sm:h-[540px] lg:h-[620px] bg-[#06122e] text-white overflow-hidden"
      >
        {slides.map((slide, idx) => (
          <div
            key={`${slide.imageUrl}-${idx}`}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === slideIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
            aria-hidden={idx !== slideIdx}
          >
            <img
              src={resolveAssetUrl(slide.imageUrl)}
              alt={slide.title || hero.heading}
              className="w-full h-full object-cover object-[center_30%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/92 via-[#0b2a5e]/72 to-[#06122e]/35" />
          </div>
        ))}

        {/* Hero Overlay Content */}
        <div className="relative z-20 h-full w-full px-5 sm:px-16 lg:px-20 flex flex-col justify-end pb-16 sm:pb-18">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#5bb02a] text-white mb-3">
              {hero.subheading || settings?.tagline}
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.06] text-white">
              {hero.heading || settings?.labName}
            </h1>
            <p className="text-sm sm:text-lg text-[#e1e8fa] mt-3 max-w-2xl leading-relaxed">
              {currentSlide?.caption || hero.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <Link
                to={currentSlide?.ctaHref || hero.primaryCtaHref || '/research'}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[var(--smile-green)] hover:opacity-95 text-white font-semibold text-sm transition"
              >
                {currentSlide?.ctaLabel || hero.primaryCtaLabel || 'Explore Research'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/openings"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg border border-white/40 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold text-sm transition"
              >
                Join Our Lab
              </Link>
            </div>
          </div>
        </div>

        {/* Slideshow Controls: Prev / Next + Pagination Dots + Pause */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-[#06122e]/70 hover:bg-[#0b2a5e] border border-white/20 text-white items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-[#06122e]/70 hover:bg-[#0b2a5e] border border-white/20 text-white items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-5 sm:left-16 lg:left-20 right-5 sm:right-16 lg:right-20 z-30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
                {slides.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Show slide ${idx + 1}: ${s.title}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-8 bg-[#5bb02a]' : 'w-2.5 bg-white/50 hover:bg-white'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="sm:hidden w-8 h-8 rounded-full bg-[#06122e]/75 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="sm:hidden w-8 h-8 rounded-full bg-[#06122e]/75 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#06122e]/75 hover:bg-[#0b2a5e] border border-white/20 text-xs font-semibold text-white cursor-pointer"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {paused ? 'Play' : 'Pause'}
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* 2. MERGED ABOUT THE LABORATORY SECTION (Directly Below Hero, Full Width) */}
      <section className="w-full px-4 sm:px-8 lg:px-14 py-14 sm:py-16 bg-[var(--smile-bg)]">
        <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-10 items-start">
          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--smile-green-text)]">
                {settings?.institution}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-1">
                About {settings?.shortName || 'SMILE Lab'}
              </h2>
              <p className="text-[var(--smile-soft)] text-base sm:text-lg mt-3 leading-relaxed">
                {about.overview || hero.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <div className="flex items-center gap-2.5 mb-2">
                  <Eye className="w-5 h-5 text-[var(--smile-green)]" />
                  <h3 className="font-bold text-lg">Vision</h3>
                </div>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.vision}</p>
              </div>
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <div className="flex items-center gap-2.5 mb-2">
                  <Target className="w-5 h-5 text-[var(--smile-green)]" />
                  <h3 className="font-bold text-lg">Mission</h3>
                </div>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.mission}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[var(--smile-line)] p-5">
                <h3 className="font-bold text-base flex items-center gap-2 mb-2">
                  <Compass className="w-4 h-4 text-[var(--smile-green)]" />
                  Research Philosophy
                </h3>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.philosophy}</p>
              </div>
              <div className="rounded-2xl border border-[var(--smile-line)] p-5">
                <h3 className="font-bold text-base flex items-center gap-2 mb-2">
                  <Cpu className="w-4 h-4 text-[var(--smile-green)]" />
                  Research Approach
                </h3>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.approach}</p>
              </div>
            </div>

            {about.objectives?.length > 0 && (
              <div>
                <h3 className="font-bold text-lg mb-3">Core Research Objectives</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm">
                  {about.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[var(--smile-green)] shrink-0 mt-1" />
                      <span className="text-[var(--smile-soft)]">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Interactive Clinical Biosignal Monitor + Key Lab Stats */}
          <div className="space-y-6">
            {hero.monitorEnabled !== false && (
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <BiosignalMonitor />
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
              <div className="border-l-4 border-[var(--smile-green)] pl-3">
                <div className="font-display font-extrabold text-2xl sm:text-3xl">
                  {stats.totalPublications || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Publications &amp; Patents</div>
              </div>
              <div className="border-l-4 border-[var(--smile-green)] pl-3">
                <div className="font-display font-extrabold text-2xl sm:text-3xl">
                  {stats.journalArticles || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Journal Articles</div>
              </div>
              <div className="border-l-4 border-[var(--smile-green)] pl-3">
                <div className="font-display font-extrabold text-2xl sm:text-3xl">
                  {stats.activeProjects || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Research Projects</div>
              </div>
              <div className="border-l-4 border-[var(--smile-green)] pl-3">
                <div className="font-display font-extrabold text-2xl sm:text-3xl">
                  {stats.teamMembers || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Lab Researchers</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RESEARCH THEMES OVERVIEW */}
      <section className="w-full px-4 sm:px-8 lg:px-14 py-14 bg-[var(--smile-surface)] border-y border-[var(--smile-line)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold">Research Areas</h2>
            <p className="text-[var(--smile-soft)] mt-1.5 text-base max-w-2xl">
              Investigations spanning Human Activity Recognition, ECG &amp; Biosignals, Brain-Computer Interfaces, and Tiny Object Detection.
            </p>
          </div>
          <Link
            to="/research"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
          >
            Explore Research &amp; Projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {researchAreas.slice(0, 6).map((area) => {
            const Icon = AREA_ICONS[area.iconKey] || Activity;
            return (
              <Link
                key={area._id}
                to={`/research?area=${area.slug}`}
                className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-6 hover:border-[var(--smile-green)] transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-[var(--smile-navy)] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#5bb02a]" />
                    </div>
                    <h3 className="text-lg font-bold group-hover:text-[var(--smile-green-text)] transition">
                      {area.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{area.summary}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {(area.keywords || []).slice(0, 4).map((kw) => (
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
      </section>

      {/* 4. PRINCIPAL INVESTIGATOR SPOTLIGHT */}
      {pi && (
        <section className="w-full px-4 sm:px-8 lg:px-14 py-14 bg-[var(--smile-bg)]">
          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_0.9fr] gap-8 items-start">
            <div className="w-44 aspect-[4/5] rounded-2xl bg-[var(--smile-navy)] overflow-hidden relative shadow-[0_0_0_1px_var(--smile-line),inset_0_-5px_0_var(--smile-green)]">
              {pi.photoUrl ? (
                <img
                  src={resolveAssetUrl(pi.photoUrl)}
                  alt={pi.name}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-5xl font-display font-extrabold">
                  {getInitials(pi.name)}
                </div>
              )}
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--smile-green-text)]">
                Principal Investigator
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">{pi.name}</h2>
              <p className="text-sm sm:text-base font-semibold text-[var(--smile-soft)] mt-1 mb-4">
                {pi.designation} · {pi.affiliation}
              </p>
              <p className="text-sm sm:text-base text-[var(--smile-soft)] leading-relaxed mb-5">
                {pi.biography || pi.shortBio}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={pi.links?.universityProfile || 'https://daiict.ac.in/faculty/ankit-vijayvargiya'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95"
                >
                  Official DAU Faculty Profile <ExternalLink className="w-4 h-4" />
                </a>
                {pi.links?.googleScholar && (
                  <a
                    href={pi.links.googleScholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg border border-[var(--smile-line)] font-semibold text-sm hover:border-[var(--smile-green)]"
                  >
                    Google Scholar <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {pi.email && (
                  <a
                    href={`mailto:${pi.email}`}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg border border-[var(--smile-line)] font-semibold text-sm hover:border-[var(--smile-green)]"
                  >
                    <Mail className="w-4 h-4" /> Email
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5 space-y-3 text-sm">
              <h3 className="font-bold text-base">Academic Highlights</h3>
              <ul className="space-y-2 text-[var(--smile-soft)] list-disc pl-4">
                {(pi.achievements || []).slice(0, 4).map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
              {pi.office && (
                <p className="text-xs text-[var(--smile-soft)] pt-2 border-t border-[var(--smile-line)]">
                  <strong>Office:</strong> {pi.office}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 5. COMPACT NEWS, ACHIEVEMENTS & PUBLICATIONS SNAPSHOT */}
      <section className="w-full px-4 sm:px-8 lg:px-14 py-14 bg-[var(--smile-surface)] border-y border-[var(--smile-line)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-extrabold">Latest Announcements &amp; Milestones</h2>
              <Link
                to="/news"
                className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
              >
                All News →
              </Link>
            </div>
            <ul className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
              {[...announcements, ...achievements].slice(0, 5).map((item) => (
                <li key={item._id} className="py-3.5 grid grid-cols-[84px_1fr] gap-3">
                  <span className="font-display font-bold text-xs uppercase text-[var(--smile-green-text)] pt-0.5">
                    {item.dateLabel}
                  </span>
                  <div>
                    <div className="font-semibold text-sm">{item.title}</div>
                    <p className="text-xs text-[var(--smile-soft)] mt-0.5 line-clamp-2">
                      {item.summary}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-extrabold">Selected Recent Publications</h2>
              <Link
                to="/publications"
                className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
              >
                All Publications →
              </Link>
            </div>
            <ul className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
              {featuredPublications.slice(0, 5).map((pub) => (
                <li key={pub._id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--smile-green-text)] font-bold">
                    <span>
                      {pub.category} · {pub.year}
                    </span>
                    {pub.doi && (
                      <a
                        href={`https://doi.org/${pub.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        DOI <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <div className="font-semibold text-sm mt-0.5">{pub.title}</div>
                  <div className="text-xs text-[var(--smile-soft)] mt-0.5">
                    {(pub.authors || []).join(', ')} — <em>{pub.venue}</em>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. OPENINGS CALL-TO-ACTION */}
      <section className="w-full px-4 sm:px-8 lg:px-14 py-14 bg-[var(--smile-navy)] text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-3xl">
            <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-[#9be06a]">
              {opening?.badge || 'Openings'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
              {opening?.title || 'Join SMILE Lab at Dhirubhai Ambani University'}
            </h2>
            <p className="text-[#d4ddf5] mt-2 text-sm sm:text-base leading-relaxed">
              {opening?.description ||
                'We invite motivated PhD, M.Tech, B.Tech thesis students, and research interns interested in biomedical signal processing, BCI, HAR, and medical imaging.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/openings"
              className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-lg bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95"
            >
              View Openings &amp; Apply Online <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-lg border border-[#4a64a8] text-white font-semibold text-sm hover:bg-[#18306a]"
            >
              Contact Lab
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

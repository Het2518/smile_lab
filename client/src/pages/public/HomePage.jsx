import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { BiosignalMonitor } from '../../components/BiosignalMonitor.jsx';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';

const DEFAULT_SLIDES = [
  {
    imageUrl: '/uploads/seed/g3.jpg',
    title: 'AI for Healthcare, Biosignals & Rehabilitation',
    caption: '47th IEEE EMBS International Conference (EMBC 2025), Copenhagen, Denmark',
    ctaLabel: 'Research & Projects',
    ctaHref: '/research',
  },
  {
    imageUrl: '/uploads/seed/g5.jpg',
    title: 'Brain-Computer Interfaces & Wearable Sensing',
    caption: 'Wearable EEG and multi-channel neuromuscular telemetry systems',
    ctaLabel: 'Openings',
    ctaHref: '/openings',
  },
  {
    imageUrl: '/uploads/seed/g4.jpg',
    title: 'International Research Collaboration',
    caption: 'SMILE Lab researchers at IEEE EMBC 2025, Copenhagen',
    ctaLabel: 'People',
    ctaHref: '/people',
  },
  {
    imageUrl: '/uploads/seed/g1.jpg',
    title: 'National AI & Computational Thinking Initiatives',
    caption: 'Launch of the CT & AI Curriculum for Classes III–VIII, Vigyan Bhawan, New Delhi',
    ctaLabel: 'News',
    ctaHref: '/news',
  },
  {
    imageUrl: '/uploads/seed/g2.jpg',
    title: 'Translational Biomedical Research',
    caption: 'Connecting physiological signal intelligence with clinical diagnostics',
    ctaLabel: 'Publications',
    ctaHref: '/publications',
  },
];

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
  const highlights = latestNews.slice(0, 5);
  const opening = settings?.openingBanner;

  const goPrev = () => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setSlideIdx((prev) => (prev + 1) % slides.length);

  return (
    <>
      <PageMeta />

      {/* 1. FULL-WIDTH HERO SLIDESHOW */}
      <section
        aria-label="SMILE Lab Showcase"
        className="relative w-full h-[430px] sm:h-[520px] lg:h-[580px] bg-[#06122e] text-white overflow-hidden"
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
              className="w-full h-full object-cover object-[center_28%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06122e]/95 via-[#06122e]/55 to-[#06122e]/25" />
          </div>
        ))}

        <div className="relative z-20 h-full w-full px-5 sm:px-14 lg:px-20 flex flex-col justify-end pb-16 sm:pb-18">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#9be06a] uppercase mb-2">
            {settings?.institution || 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar'}
          </p>
          <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] text-white max-w-4xl">
            {hero.heading || settings?.labName}
          </h1>
          <p className="text-sm sm:text-base text-[#dce4f7] mt-3 max-w-2xl leading-relaxed">
            {currentSlide?.caption || hero.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-5">
            <Link
              to={currentSlide?.ctaHref || '/research'}
              className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-md bg-[var(--smile-green)] hover:opacity-95 text-white font-semibold text-sm transition"
            >
              {currentSlide?.ctaLabel || 'Explore Research'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/openings"
              className="text-sm font-semibold text-white underline underline-offset-4 hover:text-[#9be06a]"
            >
              Join our lab →
            </Link>
          </div>
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-5 sm:left-14 lg:left-20 right-5 sm:right-14 lg:right-20 z-30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
                {slides.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Slide ${idx + 1}: ${s.title}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-7 bg-[#5bb02a]' : 'w-2 bg-white/50 hover:bg-white'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="sm:hidden w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="sm:hidden w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/50 hover:bg-black/70 text-xs font-medium text-white cursor-pointer"
                >
                  {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  {paused ? 'Play' : 'Pause'}
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* 2. MERGED ABOUT SECTION — CLEAN ACADEMIC PROSE + TELEMETRY MONITOR */}
      <section className="w-full px-5 sm:px-10 lg:px-16 py-14 bg-[var(--smile-bg)]">
        <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-12 items-start">
          <div className="space-y-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--smile-ink)]">
                About the Laboratory
              </h2>
              <p className="text-[var(--smile-soft)] text-base sm:text-[17px] mt-3 leading-relaxed">
                {about.overview || hero.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[var(--smile-line)]">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--smile-green-text)] mb-1.5">
                  Vision
                </h3>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.vision}</p>
              </div>
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--smile-green-text)] mb-1.5">
                  Mission
                </h3>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.mission}</p>
              </div>
            </div>

            {about.objectives?.length > 0 && (
              <div className="pt-5 border-t border-[var(--smile-line)]">
                <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--smile-green-text)] mb-2.5">
                  Research Objectives
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--smile-soft)] list-disc pl-5">
                  {about.objectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-8 pt-4 border-t border-[var(--smile-line)]">
              <div>
                <div className="font-display font-extrabold text-3xl text-[var(--smile-ink)]">
                  {stats.totalPublications || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Publications &amp; Patents</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-3xl text-[var(--smile-ink)]">
                  {stats.journalArticles || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Journal Articles</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-3xl text-[var(--smile-ink)]">
                  {stats.activeProjects || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Active &amp; Completed Projects</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-3xl text-[var(--smile-ink)]">
                  {stats.teamMembers || 0}
                </div>
                <div className="text-xs text-[var(--smile-soft)]">Team Members</div>
              </div>
            </div>
          </div>

          <div>
            {hero.monitorEnabled !== false && <BiosignalMonitor />}
          </div>
        </div>
      </section>

      {/* 3. RESEARCH AREAS — CLEAN EDITORIAL GRID (NO BOXED ICON CARDS) */}
      <section className="w-full px-5 sm:px-10 lg:px-16 py-14 bg-[var(--smile-surface)] border-y border-[var(--smile-line)]">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Research Focus</h2>
          <Link
            to="/research"
            className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
          >
            View all themes &amp; projects →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {researchAreas.slice(0, 6).map((area) => (
            <div key={area._id} className="pt-4 border-t-2 border-[var(--smile-navy)]">
              <Link
                to={`/research?area=${area.slug}`}
                className="font-display font-bold text-lg hover:text-[var(--smile-green-text)] transition block"
              >
                {area.title}
              </Link>
              <p className="text-sm text-[var(--smile-soft)] mt-2 leading-relaxed">
                {area.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FACULTY LEAD — CLEAN HORIZONTAL PROFILE */}
      {pi && (
        <section className="w-full px-5 sm:px-10 lg:px-16 py-14 bg-[var(--smile-bg)]">
          <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-8 items-start max-w-5xl">
            {pi.photoUrl && (
              <img
                src={resolveAssetUrl(pi.photoUrl)}
                alt={pi.name}
                className="w-40 aspect-[4/5] rounded-lg object-cover object-top border border-[var(--smile-line)]"
              />
            )}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--smile-green-text)]">
                Principal Investigator
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">{pi.name}</h2>
              <p className="text-sm text-[var(--smile-soft)] font-medium mt-1 mb-3">
                {pi.designation} · {pi.affiliation}
              </p>
              <p className="text-sm sm:text-base text-[var(--smile-soft)] leading-relaxed mb-4">
                {pi.biography || pi.shortBio}
              </p>
              <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
                <a
                  href={pi.links?.universityProfile || 'https://daiict.ac.in/faculty/ankit-vijayvargiya'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--smile-green-text)] hover:underline"
                >
                  Official DAU Faculty Profile ↗
                </a>
                {pi.links?.googleScholar && (
                  <a
                    href={pi.links.googleScholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--smile-ink)] hover:underline"
                  >
                    Google Scholar ↗
                  </a>
                )}
                {pi.email && (
                  <a href={`mailto:${pi.email}`} className="text-[var(--smile-soft)] hover:underline">
                    {pi.email}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. RECENT NEWS & PUBLICATIONS — TWO CLEAN HAIRLINE LISTS */}
      <section className="w-full px-5 sm:px-10 lg:px-16 py-14 bg-[var(--smile-surface)] border-y border-[var(--smile-line)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-2xl font-extrabold">News &amp; Announcements</h2>
              <Link
                to="/news"
                className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
              >
                Newsroom →
              </Link>
            </div>
            <ul className="divide-y divide-[var(--smile-line)] border-t border-[var(--smile-line)]">
              {highlights.map((item) => (
                <li key={item._id} className="py-3.5 grid grid-cols-[80px_1fr] gap-3">
                  <span className="font-display font-bold text-xs text-[var(--smile-green-text)] pt-0.5">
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
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-2xl font-extrabold">Recent Publications</h2>
              <Link
                to="/publications"
                className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
              >
                All publications →
              </Link>
            </div>
            <ul className="divide-y divide-[var(--smile-line)] border-t border-[var(--smile-line)]">
              {featuredPublications.slice(0, 5).map((pub) => {
                const url = pub.doi ? `https://doi.org/${pub.doi}` : pub.externalUrl;
                return (
                  <li key={pub._id} className="py-3.5">
                    <div className="text-xs font-semibold text-[var(--smile-green-text)]">
                      {pub.category} · {pub.year}
                    </div>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-sm hover:text-[var(--smile-green-text)] block mt-0.5"
                      >
                        {pub.title} ↗
                      </a>
                    ) : (
                      <div className="font-semibold text-sm mt-0.5">{pub.title}</div>
                    )}
                    <div className="text-xs text-[var(--smile-soft)] mt-0.5">
                      {(pub.authors || []).join(', ')} — <em>{pub.venue}</em>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. OPENINGS BAND */}
      <section className="w-full px-5 sm:px-10 lg:px-16 py-12 bg-[var(--smile-navy)] text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              {opening?.title || 'Openings at SMILE Lab'}
            </h2>
            <p className="text-[#d4ddf5] mt-2 text-sm sm:text-base">
              {opening?.description ||
                'Applications open for PhD scholars, M.Tech thesis students, B.Tech semester projects, and research interns.'}
            </p>
          </div>
          <Link
            to="/openings"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-md bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95 shrink-0"
          >
            View Openings &amp; Apply <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

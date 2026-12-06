import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { UncroppedPhoto } from '../../components/UncroppedPhoto.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';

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

      {/* 1. FULL-WIDTH ACADEMIC HERO SLIDESHOW (100% UNCROPPED PHOTOGRAPHY) */}
      <section
        aria-label="SMILE Lab Showcase"
        className="w-full bg-[#06122e] text-white border-b border-[#182d63]"
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Editorial Title & Navigation Controls */}
            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] sm:text-xs font-bold tracking-[0.18em] text-[#9be06a] uppercase">
                {settings?.institution || 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.85rem] font-bold leading-[1.12] text-white">
                {hero.heading || settings?.labName || 'Signal and Medical Image Learning Lab'}
              </h1>
              <p className="text-sm sm:text-base text-[#d2dcf5] leading-relaxed">
                {currentSlide?.caption || hero.description}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link
                  to={currentSlide?.ctaHref || '/research'}
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 bg-[var(--smile-green)] hover:opacity-95 text-white font-semibold text-sm transition"
                >
                  {currentSlide?.ctaLabel || 'Explore Research & Projects'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/openings"
                  className="text-sm font-semibold text-white underline underline-offset-4 hover:text-[#9be06a]"
                >
                  Join our lab →
                </Link>
              </div>

              {slides.length > 1 && (
                <div className="pt-4 border-t border-[#182d63] flex flex-wrap items-center justify-between gap-3">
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
                          idx === slideIdx ? 'w-7 bg-[#5bb02a]' : 'w-2 bg-white/40 hover:bg-white'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous slide"
                      className="w-8 h-8 border border-[#2a4382] hover:border-white text-white flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next slide"
                      className="w-8 h-8 border border-[#2a4382] hover:border-white text-white flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                      className="inline-flex items-center gap-1.5 px-2.5 h-8 border border-[#2a4382] hover:border-white text-xs font-medium text-white cursor-pointer"
                    >
                      {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                      {paused ? 'Play' : 'Pause'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Uncropped Photography Viewport */}
            <div className="lg:col-span-7">
              <div className="relative w-full h-[300px] sm:h-[380px] lg:h-[430px] border border-[#1a2f64] bg-[#09173b] overflow-hidden">
                {slides.map((slide, idx) => (
                  <div
                    key={`${slide.imageUrl}-${idx}`}
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      idx === slideIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                    aria-hidden={idx !== slideIdx}
                  >
                    <UncroppedPhoto
                      src={resolveAssetUrl(slide.imageUrl)}
                      alt={slide.title || hero.heading || 'SMILE Lab slide'}
                      heightClass="h-full"
                      darkStage
                      loading={idx === 0 ? 'eager' : 'lazy'}
                    />
                  </div>
                ))}
              </div>
              {currentSlide?.title && (
                <p className="mt-2.5 text-xs text-[#9cb0df] flex items-center justify-between gap-4">
                  <span>{currentSlide.title}</span>
                  <span className="shrink-0 tabular-nums">
                    {slideIdx + 1} / {slides.length}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. MERGED ABOUT SECTION — CLEAN ACADEMIC PROSE */}
      <section className="w-full bg-[var(--smile-bg)] py-14">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
                About the Laboratory
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--smile-heading)] mt-1">
                Signal Processing &amp; Clinical Intelligence
              </h2>
              <p className="text-[var(--smile-soft)] text-base sm:text-[16.5px] mt-3 leading-relaxed">
                {about.overview || hero.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[var(--smile-line)]">
              <div>
                <h3 className="font-bold text-xs uppercase tracking-[0.15em] text-[var(--smile-green-text)] mb-1.5">
                  Vision
                </h3>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.vision}</p>
              </div>
              <div>
                <h3 className="font-bold text-xs uppercase tracking-[0.15em] text-[var(--smile-green-text)] mb-1.5">
                  Mission
                </h3>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">{about.mission}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-[var(--smile-line)] lg:pl-10">
            {about.objectives?.length > 0 && (
              <div>
                <h3 className="font-bold text-xs uppercase tracking-[0.15em] text-[var(--smile-heading)] mb-2.5">
                  Research Objectives
                </h3>
                <ul className="space-y-2 text-sm text-[var(--smile-soft)] list-disc pl-5 leading-relaxed">
                  {about.objectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}

            <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-4 pt-5 border-t border-[var(--smile-line)]">
              <div>
                <dt className="text-xs text-[var(--smile-muted)]">Publications &amp; Patents</dt>
                <dd className="font-display font-bold text-2xl sm:text-3xl text-[var(--smile-heading)] mt-0.5">
                  {stats.totalPublications || 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--smile-muted)]">Journal Articles</dt>
                <dd className="font-display font-bold text-2xl sm:text-3xl text-[var(--smile-heading)] mt-0.5">
                  {stats.journalArticles || 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--smile-muted)]">Research Projects</dt>
                <dd className="font-display font-bold text-2xl sm:text-3xl text-[var(--smile-heading)] mt-0.5">
                  {stats.activeProjects || 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--smile-muted)]">Lab Members</dt>
                <dd className="font-display font-bold text-2xl sm:text-3xl text-[var(--smile-heading)] mt-0.5">
                  {stats.teamMembers || 0}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 3. RESEARCH AREAS — CLEAN EDITORIAL GRID */}
      <section className="w-full bg-[var(--smile-surface)] border-y border-[var(--smile-line)] py-14">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--smile-heading)]">
              Research Focus
            </h2>
            <Link
              to="/research"
              className="text-sm font-semibold text-[var(--smile-green-text)] hover:underline"
            >
              View all themes &amp; projects →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {researchAreas.slice(0, 6).map((area) => (
              <div key={area._id} className="pt-4 border-t-2 border-[var(--smile-rule)]">
                <Link
                  to={`/research?area=${area.slug}`}
                  className="font-display font-bold text-lg text-[var(--smile-heading)] hover:text-[var(--smile-green-text)] transition block"
                >
                  {area.title}
                </Link>
                <p className="text-sm text-[var(--smile-soft)] mt-2 leading-relaxed">
                  {area.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PRINCIPAL INVESTIGATOR — CLEAN HORIZONTAL PROFILE */}
      {pi && (
        <section className="w-full bg-[var(--smile-bg)] py-14">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-8 items-start max-w-5xl">
              {pi.photoUrl && (
                <img
                  src={resolveAssetUrl(pi.photoUrl)}
                  alt={pi.name}
                  className="w-40 aspect-[4/5] object-cover object-top border border-[var(--smile-line)]"
                />
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--smile-green-text)]">
                  Principal Investigator
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--smile-heading)] mt-1">
                  {pi.name}
                </h2>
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
                      className="text-[var(--smile-heading)] hover:underline"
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
          </div>
        </section>
      )}

      {/* 5. RECENT NEWS & PUBLICATIONS — TWO CLEAN HAIRLINE LISTS */}
      <section className="w-full bg-[var(--smile-surface)] border-y border-[var(--smile-line)] py-14">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-2xl font-bold text-[var(--smile-heading)]">
                News &amp; Announcements
              </h2>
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
                    <div className="font-semibold text-sm text-[var(--smile-heading)]">
                      {item.title}
                    </div>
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
              <h2 className="text-2xl font-bold text-[var(--smile-heading)]">
                Recent Publications
              </h2>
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
                        className="font-semibold text-sm text-[var(--smile-heading)] hover:text-[var(--smile-green-text)] block mt-0.5"
                      >
                        {pub.title} ↗
                      </a>
                    ) : (
                      <div className="font-semibold text-sm text-[var(--smile-heading)] mt-0.5">
                        {pub.title}
                      </div>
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
      <section className="w-full bg-[#0b2a5e] text-white py-12">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              {opening?.title || 'Openings at SMILE Lab'}
            </h2>
            <p className="text-[#d4ddf5] mt-2 text-sm sm:text-base">
              {opening?.description ||
                'Applications open for PhD scholars, M.Tech thesis students, B.Tech semester projects, and research interns.'}
            </p>
          </div>
          <Link
            to="/openings"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95 shrink-0"
          >
            View Openings &amp; Apply <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

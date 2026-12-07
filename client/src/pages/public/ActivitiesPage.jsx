import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

function formatEventDate(startDate, endDate) {
  if (!startDate) return '';
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return '';
  const fmt = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  if (!endDate) return fmt.format(start);
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime()) || start.toDateString() === end.toDateString()) {
    return fmt.format(start);
  }
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function ActivitiesPage() {
  const { bootstrap } = useBootstrap();
  const [activeType, setActiveType] = useState('all');
  const gridRef = useRef(null);

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => publicApi.getEvents(),
    initialData: () => bootstrap?.activities || [],
    initialDataUpdatedAt: 0,
    staleTime: 3 * 60 * 1000,
  });

  const eventTypes = useMemo(() => {
    const types = new Set();
    events.forEach((ev) => {
      if (ev.type) types.add(ev.type);
    });
    return ['all', ...Array.from(types)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (activeType === 'all') return events;
    return events.filter((ev) => ev.type === activeType);
  }, [events, activeType]);

  useEffect(() => {
    const container = gridRef.current;
    if (!container) return;

    const nodes = container.querySelectorAll('.reveal-card');
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );

    nodes.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        el.classList.add('is-visible');
      } else {
        el.classList.remove('is-visible');
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [filteredEvents]);

  return (
    <>
      <PageMeta
        title="Activities"
        description="Workshops, seminars, symposium visits, and academic events at SMILE Lab, DAU (DA-IICT)."
      />

      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Workshops, Seminars &amp; Gatherings
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)]">
            Laboratory Activities
          </h1>
          <p className="mt-3 text-base text-[var(--smile-soft)] max-w-3xl leading-relaxed">
            Photographic highlights from hands-on technical workshops, invited lectures, academic visits, and research symposiums.
          </p>

          {eventTypes.length > 2 && (
            <nav
              aria-label="Activity type filter"
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--smile-line)]"
            >
              {eventTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveType(t)}
                  className={`pb-3 text-sm font-semibold capitalize border-b-2 -mb-[1px] transition cursor-pointer ${
                    activeType === t
                      ? 'border-[var(--smile-rule)] text-[var(--smile-heading)]'
                      : 'border-transparent text-[var(--smile-muted)] hover:text-[var(--smile-heading)]'
                  }`}
                >
                  {t === 'all' ? 'All Activities' : t}
                </button>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="bg-[var(--smile-bg)] py-12 lg:py-16">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          {filteredEvents.length === 0 ? (
            <EmptyState
              title="No activities listed"
              description="Photographs and event summaries will appear here once added."
            />
          ) : (
            <div ref={gridRef} className="columns-1 md:columns-2 lg:columns-3 gap-7 space-y-7">
              {filteredEvents.map((ev) => {
                const imgSrc = resolveAssetUrl(ev.coverImageUrl);
                const dateText = formatEventDate(ev.startDate, ev.endDate);

                return (
                  <article
                    key={ev._id}
                    className="reveal-card group break-inside-avoid border border-[var(--smile-line)] bg-[var(--smile-surface)] overflow-hidden"
                  >
                    {imgSrc && (
                      <div className="overflow-hidden border-b border-[var(--smile-line)]">
                        <img
                          src={imgSrc}
                          alt={ev.title}
                          loading="lazy"
                          className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}

                    <div className="p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--smile-green-text)]">
                        {[dateText, ev.location].filter(Boolean).join(' · ') || ev.type || 'Activity'}
                      </p>
                      <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--smile-heading)] leading-snug">
                        {ev.title}
                      </h2>
                      {ev.description && (
                        <p className="mt-2 text-sm text-[var(--smile-soft)] leading-relaxed">
                          {ev.description}
                        </p>
                      )}
                      {ev.registrationUrl && (
                        <a
                          href={ev.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-block text-xs font-semibold text-[var(--smile-green-text)] hover:underline underline-offset-2"
                        >
                          Event details ↗
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

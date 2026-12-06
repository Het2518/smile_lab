import { useEffect, useMemo, useRef, useState } from 'react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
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
  const [events, setEvents] = useState([]);
  const [activeType, setActiveType] = useState('all');
  const [loading, setLoading] = useState(true);
  const gridRef = useRef(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getEvents()
      .then((res) => active && setEvents(Array.isArray(res) ? res : []))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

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
      { threshold: 0.08 }
    );

    nodes.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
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

      <section className="border-b border-[#dde3ee] bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5bb02a]">
            Workshops, Seminars &amp; Gatherings
          </p>
          <h1 className="mt-2 font-['Red_Hat_Display'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0b2a5e] tracking-tight">
            Laboratory Activities
          </h1>
          <p className="mt-3 text-base text-[#4e5d78] max-w-3xl leading-relaxed">
            Photographic highlights from hands-on technical workshops, invited lectures, academic visits, and research symposiums.
          </p>

          {eventTypes.length > 2 && (
            <nav
              aria-label="Activity type filter"
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#dde3ee]"
            >
              {eventTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveType(t)}
                  className={`pb-3 text-sm font-semibold capitalize border-b-2 -mb-[1px] transition ${
                    activeType === t
                      ? 'border-[#0b2a5e] text-[#0b2a5e]'
                      : 'border-transparent text-[#5d6c87] hover:text-[#0b2a5e]'
                  }`}
                >
                  {t === 'all' ? 'All Activities' : t}
                </button>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="bg-white py-12 lg:py-16">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          {loading ? (
            <PageSkeleton cards={6} />
          ) : filteredEvents.length === 0 ? (
            <EmptyState
              title="No activities listed"
              description="Photographs and event summaries will appear here once added."
            />
          ) : (
            <div
              ref={gridRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
            >
              {filteredEvents.map((ev) => {
                const imgSrc = resolveAssetUrl(ev.coverImageUrl);
                const dateText = formatEventDate(ev.startDate, ev.endDate);

                return (
                  <article key={ev._id} className="reveal-card group">
                    {imgSrc && (
                      <div className="overflow-hidden bg-[#edf1f7]">
                        <img
                          src={imgSrc}
                          alt={ev.title}
                          loading="lazy"
                          className="w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}

                    <div className="pt-4 border-b border-[#eaedf4] pb-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5bb02a]">
                        {[dateText, ev.location].filter(Boolean).join(' · ') || ev.type || 'Activity'}
                      </p>
                      <h2 className="mt-1.5 font-['Red_Hat_Display'] text-lg font-bold text-[#0b2a5e] leading-snug">
                        {ev.title}
                      </h2>
                      {ev.description && (
                        <p className="mt-2 text-sm text-[#4e5d78] leading-relaxed">
                          {ev.description}
                        </p>
                      )}
                      {ev.registrationUrl && (
                        <a
                          href={ev.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-block text-xs font-semibold text-[#0b2a5e] hover:text-[#5bb02a] underline underline-offset-2"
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

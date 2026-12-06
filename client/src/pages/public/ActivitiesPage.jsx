import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

function RevealFigure({ item }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      el?.classList.add('is-visible');
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={ref}
      className="reveal-card group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] overflow-hidden flex flex-col"
    >
      {item.coverImageUrl && (
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
          <img
            src={resolveAssetUrl(item.coverImageUrl)}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover object-[center_30%] group-hover:scale-[1.03] transition-transform duration-500"
          />
          <span className="absolute top-3 left-3 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#06122e]/85 text-[#9be06a]">
            {item.type}
          </span>
        </div>
      )}

      <figcaption className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg leading-snug">{item.title}</h2>
          {item.description && (
            <p className="text-sm text-[var(--smile-soft)] mt-2 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[var(--smile-line)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--smile-soft)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--smile-green-text)]">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(item.startDate).toLocaleDateString('en-IN', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {item.location}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

export function ActivitiesPage() {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => publicApi.getEvents(),
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <>
      <PageMeta
        title="Activities"
        description="Conferences, workshops, seminars, and academic outreach activities of SMILE Lab, DAU Gandhinagar."
      />
      <section className="w-full bg-[var(--smile-navy)] text-white py-12 px-4 sm:px-8 lg:px-14">
        <h1 className="text-3xl sm:text-5xl font-extrabold">Laboratory Activities</h1>
        <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
          Conferences, workshops, national launches, and exhibition highlights from SMILE Lab.
        </p>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-14 py-12">
        {activities.length === 0 ? (
          <EmptyState
            title="No activities published yet"
            description="Events added through Admin CMS will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {activities.map((item) => (
              <RevealFigure key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

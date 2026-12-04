import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Award, Megaphone, ExternalLink } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

export function NewsEventsPage() {
  const [filter, setFilter] = useState('all');

  const newsQuery = useQuery({
    queryKey: ['news', filter],
    queryFn: () => publicApi.getNews({ type: filter, limit: 30 }),
  });
  const eventsQuery = useQuery({
    queryKey: ['events'],
    queryFn: () => publicApi.getEvents(),
  });

  if (newsQuery.isLoading || eventsQuery.isLoading) return <PageSkeleton />;

  const newsItems = newsQuery.data?.data || [];
  const events = eventsQuery.data || [];

  return (
    <>
      <PageMeta
        title="News & Events"
        description="Latest research updates, conferences, workshops, awards, and announcements from SMILE Lab."
      />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold">News, Achievements &amp; Events</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
            Conferences, workshops, awards, paper acceptances, and announcements from SMILE Lab at DAU Gandhinagar.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* Events */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2 mb-6">
            <Calendar className="w-6 h-6 text-[var(--smile-green)]" />
            Conferences &amp; Events
          </h2>
          {events.length === 0 ? (
            <EmptyState title="No events posted yet" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {events.map((ev) => (
                <article
                  key={ev._id}
                  className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {ev.coverImageUrl && (
                      <img
                        src={resolveAssetUrl(ev.coverImageUrl)}
                        alt={ev.title}
                        className="w-full h-44 object-cover"
                      />
                    )}
                    <div className="p-5">
                      <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#e8f4df] text-[#2f7d12]">
                        {ev.type}
                      </span>
                      <h3 className="font-bold text-lg mt-2">{ev.title}</h3>
                      <p className="text-sm text-[var(--smile-soft)] mt-2">{ev.description}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-3 border-t border-[var(--smile-line)] text-xs text-[var(--smile-soft)] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[var(--smile-green)]" />
                      {new Date(ev.startDate).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[var(--smile-green)]" />
                      {ev.location}
                    </div>
                    {ev.registrationUrl && (
                      <a
                        href={ev.registrationUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--smile-green-text)] pt-1 hover:underline"
                      >
                        Details / Registration <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* News & Announcements */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-[var(--smile-green)]" />
              News &amp; Announcements
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'announcement', label: 'Announcements' },
                { id: 'achievement', label: 'Achievements' },
                { id: 'award', label: 'Awards' },
                { id: 'news', label: 'News' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    filter === t.id
                      ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                      : 'border-[var(--smile-line)] hover:border-[var(--smile-green)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {newsItems.length === 0 ? (
            <EmptyState title="No news items found" />
          ) : (
            <div className="space-y-4">
              {newsItems.map((item) => (
                <article
                  key={item._id}
                  id={item.slug}
                  className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-bg)] p-6 grid grid-cols-1 md:grid-cols-[120px_1fr] gap-4"
                >
                  <div>
                    <div className="font-display font-extrabold text-lg text-[var(--smile-green-text)]">
                      {item.dateLabel}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase text-[var(--smile-soft)] mt-1">
                      <Award className="w-3.5 h-3.5" /> {item.type.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-5 items-start">
                    <div>
                      <h3 className="text-xl font-bold">{item.title}</h3>
                      <p className="text-sm sm:text-base text-[var(--smile-soft)] mt-2">
                        {item.summary}
                      </p>
                      {item.content && item.content !== item.summary && (
                        <p className="text-sm text-[var(--smile-soft)] mt-2">{item.content}</p>
                      )}
                      {item.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--smile-surface)] border border-[var(--smile-line)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {item.coverImageUrl && (
                      <img
                        src={resolveAssetUrl(item.coverImageUrl)}
                        alt={item.title}
                        className="w-full lg:w-52 h-36 object-cover rounded-xl border border-[var(--smile-line)]"
                      />
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

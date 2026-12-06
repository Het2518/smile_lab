import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Award, Bell, ExternalLink, Newspaper } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

export function NewsEventsPage() {
  const [expandedSlug, setExpandedSlug] = useState(null);

  const newsQuery = useQuery({
    queryKey: ['news-all'],
    queryFn: () => publicApi.getNews({ limit: 50 }),
  });

  if (newsQuery.isLoading) return <PageSkeleton />;
  const allItems = newsQuery.data?.data || [];

  const announcements = allItems.filter((n) => n.type === 'announcement');
  const latestNews = allItems.filter((n) => ['news', 'research_update'].includes(n.type));
  const achievements = allItems.filter((n) => ['achievement', 'award'].includes(n.type));

  const renderUpwardTicker = (items, emptyText, accentLabel) => {
    if (items.length === 0) {
      return <p className="text-sm text-[var(--smile-soft)] p-4">{emptyText}</p>;
    }
    const loopItems = items.length >= 2 ? [0, 1] : [0];
    return (
      <div className="smile-vertical-scroll h-[440px] lg:h-[540px] pr-1">
        <div className={items.length >= 2 ? 'smile-vertical-track' : 'flex flex-col'}>
          {loopItems.map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="space-y-3 pb-3">
              {items.map((item, idx) => {
                const isLatest = idx === 0;
                return (
                  <article
                    key={`${dup}-${item._id}`}
                    className={`rounded-xl border p-4 transition ${
                      isLatest
                        ? 'border-[var(--smile-green)] bg-[#5bb02a]/8'
                        : 'border-[var(--smile-line)] bg-[var(--smile-bg)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-display font-bold text-xs text-[var(--smile-green-text)]">
                        {item.dateLabel}
                      </span>
                      {isLatest && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--smile-green)] text-white">
                          {accentLabel}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm leading-snug">{item.title}</h3>
                    <p className="text-xs text-[var(--smile-soft)] mt-1.5 leading-relaxed">
                      {item.summary}
                    </p>
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--smile-green-text)] mt-2 hover:underline"
                      >
                        View details <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <PageMeta
        title="News"
        description="Announcements, latest laboratory news, awards, and achievements from SMILE Lab, DAU Gandhinagar."
      />
      <section className="w-full bg-[var(--smile-navy)] text-white py-12 px-4 sm:px-8 lg:px-14">
        <h1 className="text-3xl sm:text-5xl font-extrabold">Newsroom</h1>
        <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
          Announcements, latest laboratory updates, awards, paper acceptances, and research milestones at SMILE Lab.
        </p>
      </section>

      {/* Raman Lab Three-Column Layout */}
      <section className="w-full px-4 sm:px-8 lg:px-14 py-12">
        {allItems.length === 0 ? (
          <EmptyState title="No news items published yet" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.65fr_1fr] gap-6 items-start">
            {/* Left Column – Announcements */}
            <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--smile-line)]">
                <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[var(--smile-green)]" />
                  Announcements
                </h2>
                <span className="text-xs text-[var(--smile-soft)]">{announcements.length}</span>
              </div>
              {renderUpwardTicker(announcements, 'No announcements right now.', 'Latest')}
            </div>

            {/* Center Column – Latest News (Widest Primary Column) */}
            <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 pb-3 mb-5 border-b border-[var(--smile-line)]">
                <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-[var(--smile-green)]" />
                  Latest News
                </h2>
                <span className="text-xs text-[var(--smile-soft)]">{latestNews.length} updates</span>
              </div>

              <div className="max-h-[580px] overflow-y-auto space-y-5 pr-1">
                {latestNews.length === 0 ? (
                  <p className="text-sm text-[var(--smile-soft)]">No news stories published yet.</p>
                ) : (
                  latestNews.map((item) => {
                    const isExpanded = expandedSlug === item.slug;
                    return (
                      <article
                        key={item._id}
                        className="rounded-xl border border-[var(--smile-line)] bg-[var(--smile-bg)] overflow-hidden"
                      >
                        {item.coverImageUrl && (
                          <div className="h-48 sm:h-56 overflow-hidden bg-slate-900">
                            <img
                              src={resolveAssetUrl(item.coverImageUrl)}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-full object-cover object-[center_30%]"
                            />
                          </div>
                        )}
                        <div className="p-5">
                          <span className="text-xs font-bold uppercase text-[var(--smile-green-text)]">
                            {item.dateLabel}
                          </span>
                          <h3 className="font-display font-bold text-lg mt-1 leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-sm text-[var(--smile-soft)] mt-2 leading-relaxed">
                            {item.summary}
                          </p>
                          {isExpanded && item.content && item.content !== item.summary && (
                            <p className="text-sm text-[var(--smile-soft)] mt-2 pt-2 border-t border-[var(--smile-line)] leading-relaxed">
                              {item.content}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-semibold">
                            {item.content && item.content !== item.summary && (
                              <button
                                type="button"
                                onClick={() => setExpandedSlug(isExpanded ? null : item.slug)}
                                className="text-[var(--smile-green-text)] hover:underline cursor-pointer"
                              >
                                {isExpanded ? 'Show less' : 'Read more →'}
                              </button>
                            )}
                            {item.externalUrl && (
                              <a
                                href={item.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[var(--smile-blue)] hover:underline"
                              >
                                Source / DOI <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column – Achievements */}
            <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--smile-line)]">
                <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-[var(--smile-green)]" />
                  Achievements
                </h2>
                <span className="text-xs text-[var(--smile-soft)]">{achievements.length}</span>
              </div>
              {renderUpwardTicker(achievements, 'No achievements posted yet.', 'Milestone')}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

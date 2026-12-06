import { useEffect, useMemo, useState } from 'react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { UncroppedPhoto } from '../../components/UncroppedPhoto.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

function TickerColumn({ title, eyebrow, items, accentColor, emptyText }) {
  const shouldScroll = items.length >= 2;
  const renderedItems = shouldScroll ? [...items, ...items] : items;

  return (
    <section className={`border-t-2 ${accentColor} border border-[var(--smile-line)] bg-[var(--smile-bg)] px-5 py-6 flex flex-col`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
        {eyebrow}
      </p>
      <h2 className="mt-1 font-display text-xl font-bold text-[var(--smile-heading)]">
        {title}
      </h2>

      <div className="mt-5 border-t border-[var(--smile-line)] pt-4">
        {items.length === 0 ? (
          <p className="text-sm text-[var(--smile-muted)] py-6">{emptyText}</p>
        ) : (
          <div className="smile-vertical-scroll h-[540px]">
            <div className={shouldScroll ? 'smile-vertical-track divide-y divide-[var(--smile-line-subtle)]' : 'divide-y divide-[var(--smile-line-subtle)]'}>
              {renderedItems.map((item, idx) => {
                const isLatest = idx % items.length === 0;
                return (
                  <article key={`${item._id}-${idx}`} className="py-4 pr-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
                      <span className="text-[var(--smile-muted)]">
                        {item.dateLabel || new Date(item.publishedAt || Date.now()).getFullYear()}
                      </span>
                      {isLatest && (
                        <span className="text-[var(--smile-green-text)]">Latest</span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-sm font-bold text-[var(--smile-heading)] leading-snug">
                      {item.title}
                    </h3>
                    {item.summary && (
                      <p className="mt-1.5 text-xs text-[var(--smile-soft)] leading-relaxed">
                        {item.summary}
                      </p>
                    )}
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs font-semibold text-[var(--smile-green-text)] hover:underline underline-offset-2"
                      >
                        Read notice ↗
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function NewsEventsPage() {
  const [items, setItems] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    publicApi
      .getNews({ limit: 50 })
      .then((res) => active && setItems(Array.isArray(res?.data) ? res.data : []))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const { announcements, latestNews, achievements } = useMemo(() => {
    const ann = [];
    const news = [];
    const ach = [];

    items.forEach((item) => {
      if (item.type === 'announcement') {
        ann.push(item);
      } else if (item.type === 'achievement' || item.type === 'award') {
        ach.push(item);
      } else {
        news.push(item);
      }
    });

    return {
      announcements: ann,
      latestNews: news,
      achievements: ach,
    };
  }, [items]);

  return (
    <>
      <PageMeta
        title="News"
        description="Announcements, latest laboratory news, paper acceptances, and achievements from SMILE Lab."
      />

      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Laboratory Bulletin
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)]">
            News, Announcements &amp; Achievements
          </h1>
          <p className="mt-3 text-base text-[var(--smile-soft)] max-w-3xl leading-relaxed">
            Recent calls, peer-reviewed publications, conference presentations, and milestones across the SMILE Laboratory.
          </p>
        </div>
      </section>

      <section className="bg-[var(--smile-surface)] py-10 lg:py-14">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          {loading ? (
            <PageSkeleton cards={3} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No bulletins posted yet"
              description="Announcements, latest news, and achievements will appear here once published."
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-3">
                <TickerColumn
                  eyebrow="Notices"
                  title="Announcements"
                  items={announcements}
                  accentColor="border-t-[var(--smile-rule)]"
                  emptyText="No active announcements at present."
                />
              </div>

              <section className="lg:col-span-6 border-t-2 border-t-[var(--smile-green)] border border-[var(--smile-line)] bg-[var(--smile-bg)] px-6 sm:px-8 py-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
                  Dispatches
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--smile-heading)]">
                  Latest News
                </h2>

                <div className="mt-5 border-t border-[var(--smile-line)] max-h-[560px] overflow-y-auto pr-2 divide-y divide-[var(--smile-line-subtle)]">
                  {latestNews.length === 0 ? (
                    <p className="text-sm text-[var(--smile-muted)] py-8">No news updates available yet.</p>
                  ) : (
                    latestNews.map((item) => {
                      const coverSrc = resolveAssetUrl(item.coverImageUrl);
                      const isExpanded = expandedId === item._id;
                      return (
                        <article key={item._id} className="py-6">
                          {coverSrc && (
                            <div className="mb-4 border border-[var(--smile-line)]">
                              <UncroppedPhoto
                                src={coverSrc}
                                alt={item.title}
                                heightClass="h-60 sm:h-72"
                              />
                            </div>
                          )}
                          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--smile-green-text)]">
                            {item.dateLabel || new Date(item.publishedAt || Date.now()).toLocaleDateString()}
                          </p>
                          <h3 className="mt-1.5 font-display text-xl font-bold text-[var(--smile-heading)] leading-snug">
                            {item.title}
                          </h3>
                          {item.summary && (
                            <p className="mt-2 text-sm text-[var(--smile-soft)] leading-relaxed">
                              {item.summary}
                            </p>
                          )}
                          {isExpanded && item.content && item.content !== item.summary && (
                            <p className="mt-2 text-sm text-[var(--smile-muted)] leading-relaxed">
                              {item.content}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold">
                            {item.content && item.content !== item.summary && (
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : item._id)}
                                className="text-[var(--smile-heading)] hover:text-[var(--smile-green-text)] underline underline-offset-2 cursor-pointer"
                              >
                                {isExpanded ? 'Show less' : 'Read more'}
                              </button>
                            )}
                            {item.externalUrl && (
                              <a
                                href={item.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[var(--smile-green-text)] hover:underline underline-offset-2"
                              >
                                External details ↗
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>

              <div className="lg:col-span-3">
                <TickerColumn
                  eyebrow="Milestones"
                  title="Achievements"
                  items={achievements}
                  accentColor="border-t-[var(--smile-rule)]"
                  emptyText="No recorded achievements yet."
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

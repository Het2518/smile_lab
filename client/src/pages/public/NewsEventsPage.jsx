import { useEffect, useMemo, useState } from 'react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

function TickerColumn({ title, eyebrow, items, accentColor, emptyText }) {
  const shouldScroll = items.length >= 2;
  const renderedItems = shouldScroll ? [...items, ...items] : items;

  return (
    <section className={`border-t-2 ${accentColor} bg-white px-5 py-6 flex flex-col`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5bb02a]">
        {eyebrow}
      </p>
      <h2 className="mt-1 font-['Red_Hat_Display'] text-xl font-bold text-[#0b2a5e]">
        {title}
      </h2>

      <div className="mt-5 border-t border-[#e4e9f2] pt-4">
        {items.length === 0 ? (
          <p className="text-sm text-[#64748f] py-6">{emptyText}</p>
        ) : (
          <div className="smile-vertical-scroll h-[540px]">
            <div className={shouldScroll ? 'smile-vertical-track divide-y divide-[#eaedf4]' : 'divide-y divide-[#eaedf4]'}>
              {renderedItems.map((item, idx) => {
                const isLatest = idx % items.length === 0;
                return (
                  <article key={`${item._id}-${idx}`} className="py-4 pr-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
                      <span className="text-[#5d6c87]">
                        {item.dateLabel || new Date(item.publishedAt || Date.now()).getFullYear()}
                      </span>
                      {isLatest && (
                        <span className="text-[#5bb02a]">Latest</span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-['Red_Hat_Display'] text-sm font-bold text-[#0b2a5e] leading-snug">
                      {item.title}
                    </h3>
                    {item.summary && (
                      <p className="mt-1.5 text-xs text-[#4e5d78] leading-relaxed">
                        {item.summary}
                      </p>
                    )}
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs font-semibold text-[#0b2a5e] hover:text-[#5bb02a] underline underline-offset-2"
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

      <section className="border-b border-[#dde3ee] bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5bb02a]">
            Laboratory Bulletin
          </p>
          <h1 className="mt-2 font-['Red_Hat_Display'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0b2a5e] tracking-tight">
            News, Announcements &amp; Achievements
          </h1>
          <p className="mt-3 text-base text-[#4e5d78] max-w-3xl leading-relaxed">
            Recent calls, peer-reviewed publications, conference presentations, and milestones across the SMILE Laboratory.
          </p>
        </div>
      </section>

      <section className="bg-[#f8fafe] py-10 lg:py-14">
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
                  accentColor="border-[#0b2a5e]"
                  emptyText="No active announcements at present."
                />
              </div>

              <section className="lg:col-span-6 border-t-2 border-[#5bb02a] bg-white px-6 sm:px-8 py-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5bb02a]">
                  Dispatches
                </p>
                <h2 className="mt-1 font-['Red_Hat_Display'] text-2xl font-bold text-[#0b2a5e]">
                  Latest News
                </h2>

                <div className="mt-5 border-t border-[#e4e9f2] max-h-[560px] overflow-y-auto pr-2 divide-y divide-[#eaedf4]">
                  {latestNews.length === 0 ? (
                    <p className="text-sm text-[#64748f] py-8">No news updates available yet.</p>
                  ) : (
                    latestNews.map((item) => {
                      const coverSrc = resolveAssetUrl(item.coverImageUrl);
                      const isExpanded = expandedId === item._id;
                      return (
                        <article key={item._id} className="py-6">
                          {coverSrc && (
                            <img
                              src={coverSrc}
                              alt={item.title}
                              loading="lazy"
                              className="w-full aspect-[16/9] object-cover bg-[#edf1f7] mb-4"
                            />
                          )}
                          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5bb02a]">
                            {item.dateLabel || new Date(item.publishedAt || Date.now()).toLocaleDateString()}
                          </p>
                          <h3 className="mt-1.5 font-['Red_Hat_Display'] text-xl font-bold text-[#0b2a5e] leading-snug">
                            {item.title}
                          </h3>
                          {item.summary && (
                            <p className="mt-2 text-sm text-[#42526e] leading-relaxed">
                              {item.summary}
                            </p>
                          )}
                          {isExpanded && item.content && item.content !== item.summary && (
                            <p className="mt-2 text-sm text-[#566681] leading-relaxed">
                              {item.content}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold">
                            {item.content && item.content !== item.summary && (
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : item._id)}
                                className="text-[#0b2a5e] hover:text-[#5bb02a] underline underline-offset-2"
                              >
                                {isExpanded ? 'Show less' : 'Read more'}
                              </button>
                            )}
                            {item.externalUrl && (
                              <a
                                href={item.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#0b2a5e] hover:text-[#5bb02a] underline underline-offset-2"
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
                  accentColor="border-[#0b2a5e]"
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

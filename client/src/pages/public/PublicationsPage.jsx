import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const PAGE_LIMIT = 10;

const CATEGORIES = [
  { id: 'all', label: 'All Publications' },
  { id: 'Journal', label: 'Journal Articles' },
  { id: 'Conference', label: 'Conference Papers' },
  { id: 'Chapter', label: 'Book Chapters' },
  { id: 'Patent', label: 'Patents' },
];

function formatAuthorsWithHighlight(authors) {
  if (!Array.isArray(authors) || authors.length === 0) return null;
  return authors.map((author, idx) => {
    const isPi = /vijayvargiya/i.test(author);
    return (
      <span key={`${author}-${idx}`}>
        {idx > 0 && ', '}
        {isPi ? <strong className="font-semibold text-[var(--smile-heading)]">{author}</strong> : author}
      </span>
    );
  });
}

export function PublicationsPage() {
  const { bootstrap } = useBootstrap();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);

  const defaultInitial = useMemo(() => {
    if (category !== 'all' || query || sort !== 'recent' || page !== 1) return undefined;
    const stats = bootstrap?.stats || {};
    const total = stats.totalPublications || (bootstrap?.featuredPublications || []).length;
    return {
      data: bootstrap?.featuredPublications || [],
      meta: { page: 1, limit: PAGE_LIMIT, total, totalPages: Math.max(1, Math.ceil(total / PAGE_LIMIT)) },
      extra: {
        counts: {
          Journal: stats.journalArticles || 20,
          Conference: stats.conferencePapers || 27,
          Chapter: 4,
          Patent: stats.patents || 4,
        },
      },
    };
  }, [bootstrap, category, query, sort, page]);

  const { data: res, isFetching } = useQuery({
    queryKey: ['publications', { category, query, sort, page }],
    queryFn: () =>
      publicApi.getPublications({
        category: category === 'all' ? undefined : category,
        q: query || undefined,
        sort,
        page,
        limit: PAGE_LIMIT,
      }),
    initialData: defaultInitial,
    initialDataUpdatedAt: 0,
    placeholderData: keepPreviousData,
    staleTime: 3 * 60 * 1000,
  });

  const items = Array.isArray(res?.data) ? res.data : [];
  const meta = res?.meta || { page: 1, limit: PAGE_LIMIT, total: items.length, totalPages: 1 };
  const counts = res?.extra?.counts || {
    Journal: bootstrap?.stats?.journalArticles,
    Conference: bootstrap?.stats?.conferencePapers,
    Patent: bootstrap?.stats?.patents,
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  };

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setPage(1);
  };

  const totalPages = Math.max(1, meta.totalPages || 1);
  const startEntry = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endEntry = Math.min(meta.total, meta.page * meta.limit);

  return (
    <>
      <PageMeta
        title="Publications"
        description="Peer-reviewed journal articles, conference papers, and patents authored by SMILE Lab researchers at DAU (DA-IICT)."
      />

      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Scholarly Output
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)]">
            Publications &amp; Patents
          </h1>
          <p className="mt-3 text-base text-[var(--smile-soft)] max-w-3xl leading-relaxed">
            Peer-reviewed articles in IEEE journals, Scientific Reports, PLoS One, Biomedical Signal Processing and Control, and allied venues.
          </p>

          <div className="mt-8 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[var(--smile-line)] pb-3">
            <nav aria-label="Publication categories" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {CATEGORIES.map((cat) => {
                const countValue = cat.id === 'all' ? meta.total : counts?.[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`whitespace-nowrap pb-2 text-sm font-semibold border-b-2 transition cursor-pointer ${
                      category === cat.id
                        ? 'border-[var(--smile-rule)] text-[var(--smile-heading)]'
                        : 'border-transparent text-[var(--smile-muted)] hover:text-[var(--smile-heading)]'
                    }`}
                  >
                    {cat.label}
                    {typeof countValue === 'number' && cat.id !== 'all' ? ` (${countValue})` : ''}
                  </button>
                );
              })}
            </nav>

            <form onSubmit={handleSearchSubmit} className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, author, venue..."
                aria-label="Search publications"
                className="w-56 sm:w-64 rounded border border-[var(--smile-line)] bg-[var(--smile-surface)] px-3 py-1.5 text-sm text-[var(--smile-ink)] placeholder:text-[var(--smile-muted)] focus:border-[var(--smile-rule)] focus:outline-none"
              />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort publications"
                className="rounded border border-[var(--smile-line)] bg-[var(--smile-surface)] px-3 py-1.5 text-sm text-[var(--smile-ink)] focus:border-[var(--smile-rule)] focus:outline-none"
              >
                <option value="recent">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <button
                type="submit"
                className="whitespace-nowrap rounded bg-[var(--smile-btn-bg)] hover:bg-[var(--smile-btn-hover)] text-white px-4 py-1.5 text-sm font-semibold transition cursor-pointer"
              >
                Filter
              </button>
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setQuery('');
                    setPage(1);
                  }}
                  className="text-xs font-semibold text-[var(--smile-muted)] hover:text-[var(--smile-heading)] underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </form>
          </div>
        </div>
      </section>

      <section className="bg-[var(--smile-bg)] py-8 lg:py-12">
        <div className={`w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 transition-opacity duration-150 ${isFetching ? 'opacity-80' : 'opacity-100'}`}>
          {items.length === 0 ? (
            <EmptyState
              title="No matching publications"
              description="Try clearing the search query or switching publication category."
            />
          ) : (
            <>
              <div className="divide-y divide-[var(--smile-line-subtle)] border-t border-b border-[var(--smile-line)]">
                {items.map((pub) => {
                  const doiUrl = pub.doi
                    ? pub.doi.startsWith('http')
                      ? pub.doi
                      : `https://doi.org/${pub.doi}`
                    : '';
                  const officialUrl = pub.externalUrl || doiUrl;
                  const pdfHref = resolveAssetUrl(pub.pdfUrl);

                  return (
                    <article
                      key={pub._id}
                      className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                    >
                      <div className="md:col-span-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--smile-green-text)]">
                        <span>{pub.category || 'Journal'}</span>
                        {pub.year && <span className="text-[var(--smile-muted)]">· {pub.year}</span>}
                      </div>

                      <div className="md:col-span-10">
                        <h2 className="font-display text-[17px] sm:text-lg font-bold text-[var(--smile-heading)] leading-snug">
                          {officialUrl ? (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[var(--smile-green-text)] transition-colors"
                            >
                              {pub.title}
                            </a>
                          ) : (
                            pub.title
                          )}
                        </h2>

                        {Array.isArray(pub.authors) && pub.authors.length > 0 && (
                          <p className="mt-1.5 text-sm text-[var(--smile-soft)]">
                            {formatAuthorsWithHighlight(pub.authors)}
                          </p>
                        )}

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                          {pub.venue && <span className="italic text-[var(--smile-ink)]">{pub.venue}</span>}

                          {officialUrl && (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[var(--smile-green-text)] hover:underline underline-offset-2"
                            >
                              View Publication ↗
                            </a>
                          )}

                          {pub.doi && (
                            <span className="text-xs text-[var(--smile-muted)]">
                              DOI: {pub.doi}
                            </span>
                          )}

                          {pdfHref && (
                            <a
                              href={pdfHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[var(--smile-heading)] hover:underline underline-offset-2"
                            >
                              PDF ↗
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[var(--smile-muted)]">
                  Showing <span className="font-semibold text-[var(--smile-heading)]">{startEntry}–{endEntry}</span> of{' '}
                  <span className="font-semibold text-[var(--smile-heading)]">{meta.total}</span> publications
                </p>

                <nav aria-label="Publications pagination" className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded border border-[var(--smile-line)] px-3 py-1.5 text-sm font-semibold text-[var(--smile-heading)] hover:border-[var(--smile-rule)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      aria-current={page === pageNum ? 'page' : undefined}
                      className={`min-w-[36px] rounded border px-2.5 py-1.5 text-sm font-semibold transition cursor-pointer ${
                        page === pageNum
                          ? 'border-[var(--smile-btn-bg)] bg-[var(--smile-btn-bg)] text-white'
                          : 'border-[var(--smile-line)] text-[var(--smile-soft)] hover:border-[var(--smile-rule)] hover:text-[var(--smile-heading)]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded border border-[var(--smile-line)] px-3 py-1.5 text-sm font-semibold text-[var(--smile-heading)] hover:border-[var(--smile-rule)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

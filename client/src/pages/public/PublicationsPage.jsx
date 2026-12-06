import { useEffect, useState } from 'react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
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
        {isPi ? <strong className="font-semibold text-[#0b2a5e]">{author}</strong> : author}
      </span>
    );
  });
}

export function PublicationsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [counts, setCounts] = useState({});
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicApi
      .getPublications({
        category: category === 'all' ? undefined : category,
        q: query || undefined,
        sort,
        page,
        limit: PAGE_LIMIT,
      })
      .then((res) => {
        if (!active) return;
        setItems(Array.isArray(res?.data) ? res.data : []);
        setMeta(res?.meta || { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
        if (res?.extra?.counts) {
          setCounts(res.extra.counts);
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [category, query, sort, page]);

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

      <section className="border-b border-[#dde3ee] bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5bb02a]">
            Scholarly Output
          </p>
          <h1 className="mt-2 font-['Red_Hat_Display'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0b2a5e] tracking-tight">
            Publications &amp; Patents
          </h1>
          <p className="mt-3 text-base text-[#4e5d78] max-w-3xl leading-relaxed">
            Peer-reviewed articles in IEEE journals, Scientific Reports, PLoS One, Biomedical Signal Processing and Control, and allied venues.
          </p>

          <div className="mt-8 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#dde3ee] pb-3">
            <nav aria-label="Publication categories" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {CATEGORIES.map((cat) => {
                const countValue = cat.id === 'all' ? meta.total : counts?.[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`whitespace-nowrap pb-2 text-sm font-semibold border-b-2 transition ${
                      category === cat.id
                        ? 'border-[#0b2a5e] text-[#0b2a5e]'
                        : 'border-transparent text-[#5d6c87] hover:text-[#0b2a5e]'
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
                className="w-56 sm:w-64 border border-[#cfd8e7] bg-white px-3 py-1.5 text-sm text-[#1a2436] focus:border-[#0b2a5e] focus:outline-none"
              />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort publications"
                className="border border-[#cfd8e7] bg-white px-3 py-1.5 text-sm text-[#1a2436] focus:border-[#0b2a5e] focus:outline-none"
              >
                <option value="recent">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <button
                type="submit"
                className="whitespace-nowrap bg-[#0b2a5e] text-white px-4 py-1.5 text-sm font-semibold hover:bg-[#133b7c] transition"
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
                  className="text-xs font-semibold text-[#5d6c87] hover:text-[#0b2a5e] underline"
                >
                  Clear
                </button>
              )}
            </form>
          </div>
        </div>
      </section>

      <section className="bg-white py-8 lg:py-12">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          {loading ? (
            <PageSkeleton cards={5} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No matching publications"
              description="Try clearing the search query or switching publication category."
            />
          ) : (
            <>
              <div className="divide-y divide-[#e4e9f2] border-t border-b border-[#e4e9f2]">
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
                      <div className="md:col-span-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#5bb02a]">
                        <span>{pub.category || 'Journal'}</span>
                        {pub.year && <span className="text-[#5d6c87]">· {pub.year}</span>}
                      </div>

                      <div className="md:col-span-10">
                        <h2 className="font-['Red_Hat_Display'] text-[17px] sm:text-lg font-bold text-[#0b2a5e] leading-snug">
                          {officialUrl ? (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#5bb02a] transition-colors"
                            >
                              {pub.title}
                            </a>
                          ) : (
                            pub.title
                          )}
                        </h2>

                        {Array.isArray(pub.authors) && pub.authors.length > 0 && (
                          <p className="mt-1.5 text-sm text-[#4a5974]">
                            {formatAuthorsWithHighlight(pub.authors)}
                          </p>
                        )}

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                          {pub.venue && <span className="italic text-[#35445e]">{pub.venue}</span>}

                          {officialUrl && (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[#0b2a5e] hover:text-[#5bb02a] underline underline-offset-2"
                            >
                              View Publication ↗
                            </a>
                          )}

                          {pub.doi && (
                            <span className="text-xs text-[#64748f]">
                              DOI: {pub.doi}
                            </span>
                          )}

                          {pdfHref && (
                            <a
                              href={pdfHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[#5bb02a] hover:text-[#0b2a5e] underline underline-offset-2"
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
                <p className="text-sm text-[#5d6c87]">
                  Showing <span className="font-semibold text-[#0b2a5e]">{startEntry}–{endEntry}</span> of{' '}
                  <span className="font-semibold text-[#0b2a5e]">{meta.total}</span> publications
                </p>

                <nav aria-label="Publications pagination" className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="border border-[#cfd8e7] px-3 py-1.5 text-sm font-semibold text-[#0b2a5e] hover:border-[#0b2a5e] disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      aria-current={page === pageNum ? 'page' : undefined}
                      className={`min-w-[36px] border px-2.5 py-1.5 text-sm font-semibold transition ${
                        page === pageNum
                          ? 'border-[#0b2a5e] bg-[#0b2a5e] text-white'
                          : 'border-[#cfd8e7] text-[#35445e] hover:border-[#0b2a5e] hover:text-[#0b2a5e]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="border border-[#cfd8e7] px-3 py-1.5 text-sm font-semibold text-[#0b2a5e] hover:border-[#0b2a5e] disabled:opacity-40 disabled:cursor-not-allowed transition"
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

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ExternalLink, FileText, Search } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'Journal', label: 'Journals' },
  { id: 'Conference', label: 'Conferences' },
  { id: 'Chapter', label: 'Book Chapters' },
  { id: 'Patent', label: 'Patents' },
];

export function PublicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') || '');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 260);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Strict 10 publications per page requirement
  const { data, isLoading } = useQuery({
    queryKey: ['publications', category, debouncedQuery, page],
    queryFn: () =>
      publicApi.getPublications({
        category,
        q: debouncedQuery || undefined,
        sort: 'year_desc',
        page,
        limit: 10,
      }),
    placeholderData: (prev) => prev,
  });

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'all') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next, { replace: true });
  };

  const publications = data?.data || [];
  const meta = data?.meta || { page: 1, total: 0, totalPages: 1 };
  const pageNumbers = Array.from({ length: meta.totalPages }, (_, i) => i + 1);

  return (
    <>
      <PageMeta
        title="Publications"
        description="Verified peer-reviewed journal papers, conference proceedings, book chapters, and patents from SMILE Lab."
      />
      <section className="w-full bg-[var(--smile-navy)] text-white py-12 px-4 sm:px-8 lg:px-14">
        <h1 className="text-3xl sm:text-5xl font-extrabold">Publications</h1>
        <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
          Peer-reviewed publications, conference proceedings, book chapters, and patents from SMILE Lab (10 entries per page).
        </p>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-14 py-10">
        {/* Compact Filter + Search Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Publication categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                aria-pressed={category === cat.id}
                className={`min-h-[40px] px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                  category === cat.id
                    ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                    : 'bg-[var(--smile-bg)] border-[var(--smile-line)] hover:border-[var(--smile-green)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[var(--smile-soft)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, author, or venue..."
              aria-label="Search publications"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--smile-green)]"
            />
          </div>
        </div>

        <p className="text-xs text-[var(--smile-soft)] mb-4">
          Showing page {meta.page} of {meta.totalPages} ({meta.total} total publications)
        </p>

        {isLoading ? (
          <PageSkeleton />
        ) : publications.length === 0 ? (
          <EmptyState
            title="No publications match your search"
            description="Try clearing the search query or selecting All."
          />
        ) : (
          <div className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
            {publications.map((pub, idx) => {
              const targetUrl = pub.doi
                ? pub.doi.startsWith('http')
                  ? pub.doi
                  : `https://doi.org/${pub.doi}`
                : pub.externalUrl || (pub.pdfUrl ? resolveAssetUrl(pub.pdfUrl) : null);

              const rankNumber = (meta.page - 1) * 10 + idx + 1;

              return (
                <article
                  key={pub._id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                      <span className="font-mono text-[var(--smile-soft)]">#{rankNumber}</span>
                      <span className="font-bold px-2 py-0.5 rounded bg-[var(--smile-surface)] border border-[var(--smile-line)] text-[var(--smile-navy)]">
                        {pub.category}
                      </span>
                      {pub.year && (
                        <span className="font-display font-bold text-[var(--smile-green-text)]">
                          {pub.year}
                        </span>
                      )}
                    </div>

                    {targetUrl ? (
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-display font-bold text-base sm:text-lg leading-snug hover:text-[var(--smile-green-text)] transition block"
                      >
                        {pub.title}
                      </a>
                    ) : (
                      <h2 className="font-display font-bold text-base sm:text-lg leading-snug">
                        {pub.title}
                      </h2>
                    )}

                    <p className="text-sm text-[var(--smile-soft)] mt-1">
                      {(pub.authors || []).join(', ')}
                    </p>
                    <p className="text-xs sm:text-sm italic text-[var(--smile-soft)]">
                      {pub.venue}
                      {pub.doi ? ` · DOI: ${pub.doi}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {targetUrl && (
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--smile-navy)] hover:bg-[var(--smile-green)] text-white text-xs font-semibold transition"
                      >
                        View Publication <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {pub.pdfUrl && (
                      <a
                        href={resolveAssetUrl(pub.pdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[var(--smile-line)] text-xs font-semibold hover:border-[var(--smile-green)]"
                      >
                        <FileText className="w-3.5 h-3.5" /> PDF
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Numbered Pagination Controls */}
        {meta.totalPages > 1 && (
          <nav
            aria-label="Publications pagination"
            className="flex flex-wrap items-center justify-between gap-4 mt-8"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--smile-line)] text-sm font-semibold disabled:opacity-40 hover:border-[var(--smile-green)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  aria-current={num === meta.page ? 'page' : undefined}
                  className={`min-w-[38px] h-[38px] px-2.5 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                    num === meta.page
                      ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                      : 'border-[var(--smile-line)] hover:border-[var(--smile-green)]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--smile-line)] text-sm font-semibold disabled:opacity-40 hover:border-[var(--smile-green)] cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </nav>
        )}
      </section>
    </>
  );
}

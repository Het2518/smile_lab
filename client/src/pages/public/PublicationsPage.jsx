import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Copy, ExternalLink, FileText, Search } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'Journal', label: 'Journals' },
  { id: 'Conference', label: 'Conferences' },
  { id: 'Chapter', label: 'Book Chapters' },
  { id: 'Patent', label: 'Patents' },
  { id: 'Preprint', label: 'Preprints' },
];

export function PublicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') || '');
  const [sort, setSort] = useState('year_desc');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ['publications', category, debouncedQuery, sort, page],
    queryFn: () =>
      publicApi.getPublications({
        category,
        q: debouncedQuery || undefined,
        sort,
        page,
        limit: 20,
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

  const copyBibtex = (pub) => {
    const key = `${(pub.authors?.[0] || 'smile').replace(/[^a-zA-Z]/g, '').toLowerCase()}${pub.year || ''}`;
    const entryType = pub.category === 'Journal' ? 'article' : pub.category === 'Chapter' ? 'incollection' : 'inproceedings';
    const bib = `@${entryType}{${key},\n  title={${pub.title}},\n  author={${(pub.authors || []).join(' and ')}},\n  booktitle={${pub.venue}},\n  year={${pub.year || ''}}${pub.doi ? `,\n  doi={${pub.doi}}` : ''}\n}`;
    navigator.clipboard?.writeText(bib).then(
      () => notify('BibTeX citation copied to clipboard', 'success'),
      () => notify('Unable to access clipboard', 'error'),
    );
  };

  const publications = data?.data || [];
  const meta = data?.meta || { page: 1, total: 0, totalPages: 1 };
  const counts = data?.extra?.counts || {};
  const totalAll = Object.values(counts).reduce((acc, n) => acc + (Number(n) || 0), 0);

  return (
    <>
      <PageMeta
        title="Publications"
        description="Peer-reviewed journal articles, conference papers, book chapters, and patents from SMILE Lab, DAU Gandhinagar."
      />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold">Publications Repository</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
            Peer-reviewed journal papers, international conference proceedings, book chapters, and patents from SMILE Lab.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Live Counts */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <div className="border-l-4 border-[var(--smile-green)] pl-3">
            <div className="font-display font-extrabold text-3xl">{totalAll}</div>
            <div className="text-xs text-[var(--smile-soft)]">Total Outputs</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-3">
            <div className="font-display font-extrabold text-3xl">{counts.Journal || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Journal Articles</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-3">
            <div className="font-display font-extrabold text-3xl">{counts.Conference || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Conference Papers</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-3">
            <div className="font-display font-extrabold text-3xl">{counts.Chapter || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Book Chapters</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-3">
            <div className="font-display font-extrabold text-3xl">{counts.Patent || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Patents</div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Publication categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                aria-pressed={category === cat.id}
                className={`min-h-[42px] px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                  category === cat.id
                    ? 'bg-[var(--smile-navy)] text-white border-[var(--smile-navy)]'
                    : 'bg-[var(--smile-bg)] border-[var(--smile-line)] hover:border-[var(--smile-green)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-[var(--smile-soft)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, author, venue, e.g. sEMG, gait..."
                aria-label="Search publications"
                className="w-full min-h-[42px] pl-9 pr-3 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--smile-green)]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort publications"
              className="min-h-[42px] px-3 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
            >
              <option value="year_desc">Newest first</option>
              <option value="year_asc">Oldest first</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-[var(--smile-soft)] mb-3">
          Showing {publications.length} of {meta.total} matching publication(s)
        </p>

        {isLoading ? (
          <PageSkeleton />
        ) : publications.length === 0 ? (
          <EmptyState
            title="No publications match your search"
            description="Try clearing the search query or switching to the All category."
          />
        ) : (
          <ol className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
            {publications.map((pub) => {
              const isOpen = expandedId === pub._id;
              return (
                <li
                  key={pub._id}
                  className="py-4 grid grid-cols-1 md:grid-cols-[130px_1fr] gap-2 md:gap-6"
                >
                  <div className="text-xs font-semibold text-[var(--smile-soft)]">
                    <span className="inline-block px-2 py-0.5 rounded bg-[var(--smile-surface)] border border-[var(--smile-line)]">
                      {pub.category}
                    </span>
                    {pub.year && (
                      <span className="md:block text-[var(--smile-green-text)] font-display font-bold text-sm ml-2 md:ml-0 md:mt-1">
                        {pub.year}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-base sm:text-lg leading-snug">
                      {pub.title}
                    </h2>
                    <p className="text-sm text-[var(--smile-soft)] mt-1">
                      {(pub.authors || []).map((author, idx) => (
                        <span key={idx}>
                          {idx > 0 && ', '}
                          {author.includes('Vijayvargiya') ? (
                            <strong className="text-[var(--smile-ink)]">{author}</strong>
                          ) : (
                            author
                          )}
                        </span>
                      ))}
                    </p>
                    <p className="text-sm italic text-[var(--smile-soft)] mt-0.5">{pub.venue}</p>

                    <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs">
                      {pub.doi && (
                        <a
                          href={
                            pub.doi.startsWith('http')
                              ? pub.doi
                              : `https://doi.org/${pub.doi}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--smile-green-text)] hover:underline"
                        >
                          DOI: {pub.doi} <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {pub.externalUrl && (
                        <a
                          href={pub.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--smile-blue)] hover:underline"
                        >
                          Publisher Link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {pub.pdfUrl && (
                        <a
                          href={resolveAssetUrl(pub.pdfUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--smile-green-text)] hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </a>
                      )}
                      {pub.abstract && (
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : pub._id)}
                          className="font-semibold text-[var(--smile-soft)] hover:text-[var(--smile-ink)] cursor-pointer"
                        >
                          {isOpen ? 'Hide Abstract' : 'Read Abstract'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => copyBibtex(pub)}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--smile-soft)] hover:text-[var(--smile-ink)] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> BibTeX
                      </button>
                    </div>

                    {isOpen && pub.abstract && (
                      <div className="mt-3 p-4 rounded-xl bg-[var(--smile-surface)] border border-[var(--smile-line)] text-sm text-[var(--smile-soft)] leading-relaxed">
                        {pub.abstract}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between gap-4 mt-8">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-lg border border-[var(--smile-line)] text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-sm text-[var(--smile-soft)]">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="px-4 py-2 rounded-lg border border-[var(--smile-line)] text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </>
  );
}

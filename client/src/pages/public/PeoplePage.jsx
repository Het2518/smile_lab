import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ExternalLink, Mail } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const CATEGORY_ORDER = [
  { key: 'faculty', label: 'Faculty & Principal Investigator' },
  { key: 'phd', label: 'PhD Scholars' },
  { key: 'mtech', label: 'M.Tech Research Students' },
  { key: 'associate', label: 'Research Associates & Interns' },
  { key: 'collaborator', label: 'Collaborators' },
  { key: 'alumni', label: 'Alumni' },
];

function initials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');
}

export function PeoplePage() {
  const { data: people = [], isLoading } = useQuery({
    queryKey: ['researchers'],
    queryFn: () => publicApi.getResearchers(),
  });

  if (isLoading) return <PageSkeleton />;

  const faculty = people.filter((p) => p.category === 'faculty');

  return (
    <>
      <PageMeta
        title="Research Team"
        description="Faculty, M.Tech research students, scholars, and collaborators at SMILE Lab, DAU Gandhinagar."
      />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold">People &amp; Research Team</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
            Meet the faculty lead, M.Tech researchers, and collaborators advancing biomedical AI and healthcare signal processing at DAU Gandhinagar.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {faculty.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold pb-2 border-b-2 border-[var(--smile-green)] mb-6">
              Principal Investigator
            </h2>
            <div className="space-y-6">
              {faculty.map((pi) => (
                <div
                  key={pi._id}
                  className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-6 items-start"
                >
                  <div className="w-40 sm:w-44 aspect-[4/5] rounded-xl bg-[var(--smile-navy)] overflow-hidden relative shadow-[inset_0_-5px_0_var(--smile-green)]">
                    {pi.photoUrl ? (
                      <img
                        src={resolveAssetUrl(pi.photoUrl)}
                        alt={pi.name}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-4xl font-display font-extrabold">
                        {initials(pi.name)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold">{pi.name}</h3>
                    <p className="text-[var(--smile-green-text)] font-semibold mt-1">
                      {pi.designation} · {pi.affiliation}
                    </p>
                    <p className="text-sm sm:text-base text-[var(--smile-soft)] mt-3 leading-relaxed">
                      {pi.shortBio || pi.biography}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {(pi.researchInterests || []).slice(0, 6).map((ri) => (
                        <span
                          key={ri}
                          className="text-xs px-2.5 py-0.5 rounded-full bg-[#5bb02a]/12 text-[var(--smile-green-text)] font-medium"
                        >
                          {ri}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-3 mt-5">
                      <Link
                        to={`/people/${pi.slug}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--smile-green)] text-white text-sm font-semibold hover:opacity-95"
                      >
                        View full profile <ArrowRight className="w-4 h-4" />
                      </Link>
                      {pi.email && (
                        <a
                          href={`mailto:${pi.email}`}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm font-semibold"
                        >
                          <Mail className="w-4 h-4" /> Email
                        </a>
                      )}
                      {pi.links?.googleScholar && (
                        <a
                          href={pi.links.googleScholar}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm font-semibold"
                        >
                          Scholar <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {CATEGORY_ORDER.filter((c) => c.key !== 'faculty').map((group) => {
          const members = people.filter((p) => p.category === group.key);
          if (members.length === 0) return null;
          return (
            <div key={group.key}>
              <h2 className="text-2xl font-extrabold pb-2 border-b-2 border-[var(--smile-green)] mb-6">
                {group.label}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {members.map((m) => (
                  <Link
                    key={m._id}
                    to={`/people/${m.slug}`}
                    className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5 hover:border-[var(--smile-green)] transition flex flex-col justify-between"
                  >
                    <div className="flex items-center gap-4">
                      {m.photoUrl ? (
                        <img
                          src={resolveAssetUrl(m.photoUrl)}
                          alt={m.name}
                          className="w-16 h-16 rounded-full object-cover shrink-0 border-2 border-[var(--smile-green)]"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-[var(--smile-navy)] text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0 shadow-[inset_0_-4px_0_var(--smile-green)]">
                          {initials(m.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-lg truncate group-hover:text-[var(--smile-green-text)]">
                          {m.name}
                        </h3>
                        <p className="text-xs font-semibold text-[var(--smile-green-text)]">
                          {m.designation}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-[var(--smile-soft)] mt-4 line-clamp-2">
                      {m.shortBio || m.currentResearchWork}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[var(--smile-line)] flex items-center justify-between text-xs font-semibold text-[var(--smile-green-text)]">
                      <span>View profile</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}

        {people.length === 0 && (
          <EmptyState
            title="No profiles published yet"
            description="Profiles added in the Admin CMS will appear here automatically."
          />
        )}
      </section>
    </>
  );
}

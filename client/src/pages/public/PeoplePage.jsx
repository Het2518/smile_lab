import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Mail } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const SPEECH_LAB_CATEGORIES = [
  { key: 'faculty', label: 'Faculty' },
  { key: 'collaborator', label: 'Collaborators' },
  { key: 'phd', label: 'PhD Scholars' },
  { key: 'mtech', label: 'M.Tech Students' },
  { key: 'btech', label: 'B.Tech Students' },
  { key: 'intern', label: 'Interns' },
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

function getExternalProfileUrl(person) {
  const links = person.links || {};
  if (person.category === 'faculty') {
    return links.universityProfile || links.googleScholar || links.website || null;
  }
  return links.linkedin || links.website || links.github || null;
}

function FacultyBlock({ person }) {
  const externalUrl = getExternalProfileUrl(person);
  return (
    <article className="py-6 border-b border-[var(--smile-line)] grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-6 items-start">
      {person.photoUrl ? (
        <img
          src={resolveAssetUrl(person.photoUrl)}
          alt={person.name}
          loading="lazy"
          className="w-40 aspect-[4/5] rounded-lg object-cover object-top border border-[var(--smile-line)]"
        />
      ) : (
        <div className="w-40 aspect-[4/5] rounded-lg bg-[var(--smile-surface)] border border-[var(--smile-line)] flex items-center justify-center font-display font-bold text-3xl text-[var(--smile-navy)]">
          {initials(person.name)}
        </div>
      )}

      <div>
        <h3 className="font-display font-extrabold text-2xl">{person.name}</h3>
        <p className="text-sm font-semibold text-[var(--smile-green-text)] mt-0.5">
          {person.designation} · {person.affiliation}
        </p>
        {(person.biography || person.shortBio) && (
          <p className="text-sm text-[var(--smile-soft)] mt-3 leading-relaxed max-w-4xl">
            {person.biography || person.shortBio}
          </p>
        )}
        {person.researchInterests?.length > 0 && (
          <p className="text-xs sm:text-sm text-[var(--smile-soft)] mt-3">
            <strong className="text-[var(--smile-ink)]">Research Interests: </strong>
            {person.researchInterests.join(', ')}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-5 mt-4 text-sm font-semibold">
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--smile-green-text)] hover:underline"
            >
              Official Faculty Profile <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {person.links?.googleScholar && (
            <a
              href={person.links.googleScholar}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--smile-ink)] hover:underline"
            >
              Google Scholar <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {person.email && (
            <a
              href={`mailto:${person.email}`}
              className="inline-flex items-center gap-1.5 text-[var(--smile-soft)] hover:underline"
            >
              <Mail className="w-3.5 h-3.5" /> {person.email}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function MemberRow({ person }) {
  const externalUrl = getExternalProfileUrl(person);
  const links = person.links || {};
  const hasRealPhoto = Boolean(person.photoUrl);

  const inner = (
    <div className="flex items-start gap-4 py-4 px-3 rounded-xl hover:bg-[var(--smile-surface)] transition">
      {hasRealPhoto ? (
        <img
          src={resolveAssetUrl(person.photoUrl)}
          alt={person.name}
          loading="lazy"
          className="w-16 h-16 rounded-full object-cover object-top border border-[var(--smile-line)] shrink-0"
        />
      ) : (
        <div
          className="w-14 h-14 rounded-full bg-[var(--smile-surface)] border border-[var(--smile-line)] text-[var(--smile-navy)] font-display font-bold text-base flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {initials(person.name)}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display font-bold text-base text-[var(--smile-ink)]">
            {person.name}
          </h3>
          {externalUrl && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--smile-green-text)]">
              Profile <ExternalLink className="w-3 h-3" />
            </span>
          )}
        </div>
        <p className="text-xs font-medium text-[var(--smile-soft)]">{person.designation}</p>
        {person.researchInterests?.length > 0 && (
          <p className="text-xs text-[var(--smile-soft)] mt-1">
            {person.researchInterests.join(' · ')}
          </p>
        )}
        {(links.linkedin || links.github || links.website) && (
          <div className="flex flex-wrap gap-3 mt-1.5 text-xs font-semibold text-[var(--smile-green-text)]">
            {links.linkedin && <span>LinkedIn ↗</span>}
            {links.website && <span>Portfolio ↗</span>}
            {links.github && <span>GitHub ↗</span>}
          </div>
        )}
      </div>
    </div>
  );

  if (externalUrl) {
    return (
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block border-b border-[var(--smile-line)] focus:outline-none focus:ring-2 focus:ring-[var(--smile-green)] rounded-xl"
      >
        {inner}
      </a>
    );
  }

  return <div className="border-b border-[var(--smile-line)]">{inner}</div>;
}

export function PeoplePage() {
  const { data: people = [], isLoading } = useQuery({
    queryKey: ['researchers'],
    queryFn: () => publicApi.getResearchers(),
  });

  if (isLoading) return <PageSkeleton />;

  const populatedGroups = SPEECH_LAB_CATEGORIES.map((group) => ({
    ...group,
    members: people.filter((p) => p.category === group.key),
  })).filter((g) => g.members.length > 0);

  return (
    <>
      <PageMeta
        title="People"
        description="Faculty, collaborators, PhD scholars, M.Tech students, B.Tech students, and interns at SMILE Lab, DAU Gandhinagar."
      />
      <section className="w-full bg-[var(--smile-navy)] text-white py-10 px-5 sm:px-10 lg:px-16">
        <h1 className="text-3xl sm:text-4xl font-extrabold">People</h1>
        <p className="text-[#d4ddf5] text-sm sm:text-base max-w-3xl mt-2">
          Faculty, collaborators, PhD scholars, M.Tech students, B.Tech students, and interns at SMILE Lab, Dhirubhai Ambani University.
        </p>
      </section>

      <section className="w-full px-5 sm:px-10 lg:px-16 py-12 space-y-12">
        {populatedGroups.length === 0 ? (
          <EmptyState
            title="No profiles published yet"
            description="Profiles managed in the Admin CMS will appear here."
          />
        ) : (
          populatedGroups.map((group) => (
            <div key={group.key}>
              <h2 className="text-xl sm:text-2xl font-extrabold pb-2 border-b-2 border-[var(--smile-navy)] mb-4">
                {group.label}
              </h2>

              {group.key === 'faculty' ? (
                <div>
                  {group.members.map((member) => (
                    <FacultyBlock key={member._id} person={member} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8">
                  {group.members.map((member) => (
                    <MemberRow key={member._id} person={member} />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </section>
    </>
  );
}

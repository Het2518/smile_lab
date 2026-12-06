import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Globe, Linkedin, Mail } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

// Speech Research Lab category order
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

function PersonCard({ person }) {
  const externalUrl = getExternalProfileUrl(person);
  const links = person.links || {};

  const cardInner = (
    <div className="h-full rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] overflow-hidden flex flex-col hover:border-[var(--smile-green)] hover:shadow-md transition">
      <div className="aspect-[4/3] w-full bg-[var(--smile-navy)] relative overflow-hidden">
        {person.photoUrl ? (
          <img
            src={resolveAssetUrl(person.photoUrl)}
            alt={person.name}
            loading="lazy"
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-display font-extrabold text-4xl">
            {initials(person.name)}
          </div>
        )}
        <span className="absolute inset-x-0 bottom-0 h-1 bg-[var(--smile-green)]" />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg text-[var(--smile-ink)] leading-snug">
            {person.name}
          </h3>
          <p className="text-xs font-semibold text-[var(--smile-green-text)] mt-0.5">
            {person.designation}
          </p>
          {person.affiliation && (
            <p className="text-xs text-[var(--smile-soft)] mt-1">{person.affiliation}</p>
          )}
          {person.shortBio && (
            <p className="text-xs sm:text-sm text-[var(--smile-soft)] mt-2.5 line-clamp-3">
              {person.shortBio}
            </p>
          )}
          {person.researchInterests?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {person.researchInterests.slice(0, 4).map((ri) => (
                <span
                  key={ri}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-[#5bb02a]/12 text-[var(--smile-green-text)] font-medium"
                >
                  {ri}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[var(--smile-line)] flex flex-wrap items-center justify-between gap-2 text-xs">
          {externalUrl ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--smile-green-text)]">
              {person.category === 'faculty' ? 'Official Faculty Profile' : 'View External Profile'}
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          ) : (
            <span className="text-[var(--smile-soft)]">SMILE Lab Member</span>
          )}

          <div className="flex items-center gap-2 text-[var(--smile-soft)]">
            {person.email && (
              <span title={person.email}>
                <Mail className="w-3.5 h-3.5" />
              </span>
            )}
            {links.linkedin && <Linkedin className="w-3.5 h-3.5" />}
            {links.website && <Globe className="w-3.5 h-3.5" />}
          </div>
        </div>
      </div>
    </div>
  );

  if (externalUrl) {
    return (
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full focus:outline-none focus:ring-2 focus:ring-[var(--smile-green)] rounded-2xl"
      >
        {cardInner}
      </a>
    );
  }

  return <div className="h-full">{cardInner}</div>;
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
      <section className="w-full bg-[var(--smile-navy)] text-white py-12 px-4 sm:px-8 lg:px-14">
        <h1 className="text-3xl sm:text-5xl font-extrabold">People</h1>
        <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
          Faculty, collaborators, doctoral scholars, graduate &amp; undergraduate students, and interns working at SMILE Lab, Dhirubhai Ambani University.
        </p>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-14 py-12 space-y-12">
        {populatedGroups.length === 0 ? (
          <EmptyState
            title="No profiles published yet"
            description="Profiles managed in the Admin CMS will appear here automatically."
          />
        ) : (
          populatedGroups.map((group) => (
            <div key={group.key}>
              <div className="flex items-center justify-between pb-2.5 border-b-2 border-[var(--smile-green)] mb-6">
                <h2 className="text-2xl font-extrabold">{group.label}</h2>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--smile-surface)] border border-[var(--smile-line)] text-[var(--smile-soft)]">
                  {group.members.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {group.members.map((member) => (
                  <PersonCard key={member._id} person={member} />
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}

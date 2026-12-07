import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Mail } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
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
    <article className="py-6 border-b border-[var(--smile-line)] grid grid-cols-1 sm:grid-cols-[172px_1fr] gap-7 items-start">
      {person.photoUrl && (
        <img
          src={resolveAssetUrl(person.photoUrl)}
          alt={person.name}
          className="w-44 aspect-[4/5] rounded object-cover object-top border border-[var(--smile-line)] bg-[var(--smile-surface)]"
        />
      )}

      <div>
        <h3 className="font-display font-bold text-2xl text-[var(--smile-heading)]">
          {person.name}
        </h3>
        <p className="text-sm font-semibold text-[var(--smile-green-text)] mt-1">
          {person.designation} · {person.affiliation}
        </p>
        {(person.biography || person.shortBio) && (
          <p className="text-sm text-[var(--smile-soft)] mt-3 leading-relaxed max-w-4xl">
            {person.biography || person.shortBio}
          </p>
        )}
        {person.researchInterests?.length > 0 && (
          <p className="text-xs sm:text-sm text-[var(--smile-soft)] mt-3">
            <strong className="text-[var(--smile-heading)]">Research Interests: </strong>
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
              className="inline-flex items-center gap-1 text-[var(--smile-heading)] hover:underline"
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

function StudentAcademicCard({ person }) {
  const externalUrl = getExternalProfileUrl(person);
  const links = person.links || {};
  const hasRealPhoto = Boolean(person.photoUrl);

  return (
    <article className="border-t-2 border-t-[var(--smile-rule)] border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5 flex flex-col justify-between gap-4">
      <div>
        {hasRealPhoto && (
          <img
            src={resolveAssetUrl(person.photoUrl)}
            alt={person.name}
            loading="lazy"
            className="w-24 h-28 rounded object-cover object-top border border-[var(--smile-line)] mb-4"
          />
        )}

        <h3 className="font-display font-bold text-lg text-[var(--smile-heading)] leading-snug">
          {externalUrl ? (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--smile-green-text)] transition hover:underline underline-offset-2"
            >
              {person.name}
            </a>
          ) : (
            person.name
          )}
        </h3>

        <p className="text-xs font-semibold text-[var(--smile-green-text)] mt-1">
          {person.designation}
        </p>

        {person.affiliation && (
          <p className="text-xs text-[var(--smile-muted)] mt-1 leading-relaxed">
            {person.affiliation}
          </p>
        )}

        {person.researchInterests?.length > 0 && (
          <p className="text-xs text-[var(--smile-soft)] mt-3 leading-relaxed">
            {person.researchInterests.join(' · ')}
          </p>
        )}
      </div>

      {(links.linkedin || links.website || links.github) && (
        <div className="pt-3 border-t border-[var(--smile-line)] flex flex-wrap gap-4 text-xs font-semibold">
          {links.linkedin && (
            <a
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--smile-green-text)] hover:underline"
            >
              LinkedIn ↗
            </a>
          )}
          {links.website && (
            <a
              href={links.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--smile-green-text)] hover:underline"
            >
              Portfolio ↗
            </a>
          )}
          {links.github && (
            <a
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--smile-heading)] hover:underline"
            >
              GitHub ↗
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function PeoplePage() {
  const { bootstrap } = useBootstrap();
  const { data: people = [] } = useQuery({
    queryKey: ['researchers'],
    queryFn: () => publicApi.getResearchers(),
    initialData: () => bootstrap?.researchers || [],
    initialDataUpdatedAt: 0,
    staleTime: 3 * 60 * 1000,
  });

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

      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Research Team
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)]">
            People
          </h1>
          <p className="mt-3 text-base text-[var(--smile-soft)] max-w-3xl leading-relaxed">
            Faculty, collaborators, PhD scholars, M.Tech students, B.Tech students, and research interns working at SMILE Lab, Dhirubhai Ambani University.
          </p>
        </div>
      </section>

      <section className="w-full bg-[var(--smile-bg)] py-12">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          {populatedGroups.length === 0 ? (
            <EmptyState
              title="No profiles published yet"
              description="Profiles managed in the Admin CMS will appear here."
            />
          ) : (
            populatedGroups.map((group) => (
              <div key={group.key}>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--smile-heading)] pb-2.5 border-b-2 border-[var(--smile-rule)] mb-6">
                  {group.label}
                </h2>

                {group.key === 'faculty' ? (
                  <div>
                    {group.members.map((member) => (
                      <FacultyBlock key={member._id} person={member} />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {group.members.map((member) => (
                      <StudentAcademicCard key={member._id} person={member} />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}

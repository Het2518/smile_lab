import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ExternalLink,
  FolderGit2,
  Github,
  Globe,
  GraduationCap,
  Info,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

function initials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');
}

export function PersonProfilePage() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['researcher', slug],
    queryFn: () => publicApi.getResearcherBySlug(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !data?.researcher) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-3">Researcher profile not found</h1>
        <Link to="/people" className="text-[var(--smile-green-text)] font-semibold hover:underline">
          ← Back to Research Team
        </Link>
      </div>
    );
  }

  const { researcher: person, projects = [], publications = [] } = data;
  const links = person.links || {};

  return (
    <>
      <PageMeta title={person.name} description={person.shortBio || person.designation} />
      <section className="bg-[var(--smile-navy)] text-white py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/people"
            className="inline-flex items-center gap-1.5 text-sm text-[#9be06a] hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Research Team
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] gap-8 items-center">
            <div className="w-40 sm:w-44 aspect-[4/5] rounded-2xl bg-[#0e1f4a] overflow-hidden border border-[#2a4790] shadow-[inset_0_-5px_0_var(--smile-green)]">
              {person.photoUrl ? (
                <img
                  src={resolveAssetUrl(person.photoUrl)}
                  alt={person.name}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-5xl font-display font-extrabold">
                  {initials(person.name)}
                </div>
              )}
            </div>

            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-[#9be06a] mb-2">
                {person.category === 'faculty'
                  ? 'Faculty · Principal Investigator'
                  : person.category.toUpperCase()}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold">{person.name}</h1>
              <p className="text-[#d4ddf5] text-base sm:text-lg mt-2">
                {person.designation} · {person.affiliation}
              </p>

              <div className="flex flex-wrap gap-3 mt-5">
                {person.email && (
                  <a
                    href={`mailto:${person.email}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--smile-green)] text-white text-xs sm:text-sm font-semibold"
                  >
                    <Mail className="w-4 h-4" /> {person.email}
                  </a>
                )}
                {links.googleScholar && (
                  <a
                    href={links.googleScholar}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#4a64a8] text-white text-xs sm:text-sm font-semibold hover:bg-[#18306a]"
                  >
                    Google Scholar <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {links.github && (
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#4a64a8] text-white text-xs sm:text-sm font-semibold hover:bg-[#18306a]"
                  >
                    <Github className="w-4 h-4" /> GitHub
                  </a>
                )}
                {links.linkedin && (
                  <a
                    href={links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#4a64a8] text-white text-xs sm:text-sm font-semibold hover:bg-[#18306a]"
                  >
                    <Linkedin className="w-4 h-4" /> LinkedIn
                  </a>
                )}
                {links.website && (
                  <a
                    href={links.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#4a64a8] text-white text-xs sm:text-sm font-semibold hover:bg-[#18306a]"
                  >
                    <Globe className="w-4 h-4" /> Website
                  </a>
                )}
                {links.universityProfile && (
                  <a
                    href={links.universityProfile}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#4a64a8] text-white text-xs sm:text-sm font-semibold hover:bg-[#18306a]"
                  >
                    DAU Profile <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        {person.isProfileIncomplete && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 text-amber-950 p-4 flex items-start gap-3 text-sm">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <div>
              <strong>Editable Profile Placeholder:</strong> Only verified public details are shown here. Lab administrators can add profile photographs, thesis details, publications, GitHub, and LinkedIn links directly through{' '}
              <Link to="/admin/people" className="underline font-semibold">
                Admin CMS → People
              </Link>
              .
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8">
          <div className="space-y-8">
            {(person.biography || person.shortBio) && (
              <div>
                <h2 className="text-2xl font-extrabold mb-3">Biography &amp; Overview</h2>
                <p className="text-[var(--smile-soft)] whitespace-pre-line leading-relaxed">
                  {person.biography || person.shortBio}
                </p>
              </div>
            )}

            {person.currentResearchWork && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6">
                <h2 className="text-xl font-bold mb-2">Current Research Work</h2>
                <p className="text-sm sm:text-base text-[var(--smile-soft)]">
                  {person.currentResearchWork}
                </p>
              </div>
            )}

            {person.education?.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-4">
                  <GraduationCap className="w-6 h-6 text-[var(--smile-green)]" />
                  Academic Background
                </h2>
                <ul className="space-y-3">
                  {person.education.map((ed, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-[var(--smile-line)] p-4 bg-[var(--smile-bg)]"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <strong className="font-display text-base">{ed.degree}</strong>
                        {ed.year && (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#e8f4df] text-[#2f7d12]">
                            {ed.year}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-[var(--smile-soft)] mt-1">{ed.institution}</div>
                      {ed.details && (
                        <div className="text-xs text-[var(--smile-soft)] mt-1">{ed.details}</div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {person.achievements?.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-4">
                  <Award className="w-6 h-6 text-[var(--smile-green)]" />
                  Academic Achievements
                </h2>
                <ul className="space-y-2 list-disc pl-5 text-sm sm:text-base text-[var(--smile-soft)]">
                  {person.achievements.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-5">
            {(person.office || person.phone || person.email) && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5 space-y-3 text-sm">
                <h3 className="font-bold text-base">Contact &amp; Office</h3>
                {person.office && (
                  <div className="flex items-start gap-2.5 text-[var(--smile-soft)]">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[var(--smile-green)]" />
                    <span>{person.office}</span>
                  </div>
                )}
                {person.phone && (
                  <div className="flex items-center gap-2.5 text-[var(--smile-soft)]">
                    <Phone className="w-4 h-4 shrink-0 text-[var(--smile-green)]" />
                    <span>{person.phone}</span>
                  </div>
                )}
                {person.email && (
                  <div className="flex items-center gap-2.5 text-[var(--smile-soft)] break-all">
                    <Mail className="w-4 h-4 shrink-0 text-[var(--smile-green)]" />
                    <a href={`mailto:${person.email}`} className="hover:underline">
                      {person.email}
                    </a>
                  </div>
                )}
              </div>
            )}

            {person.researchInterests?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <h3 className="font-bold text-base mb-3">Research Interests</h3>
                <div className="flex flex-wrap gap-1.5">
                  {person.researchInterests.map((ri) => (
                    <span
                      key={ri}
                      className="text-xs px-2.5 py-1 rounded-full bg-[#5bb02a]/12 text-[var(--smile-green-text)] font-medium"
                    >
                      {ri}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {person.technicalInterests?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <h3 className="font-bold text-base mb-3">Technical Focus</h3>
                <div className="flex flex-wrap gap-1.5">
                  {person.technicalInterests.map((ti) => (
                    <span
                      key={ti}
                      className="text-xs px-2.5 py-1 rounded-md border border-[var(--smile-line)] bg-[var(--smile-bg)]"
                    >
                      {ti}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {person.teaching?.length > 0 && (
              <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-5">
                <h3 className="font-bold text-base mb-2">Teaching at DAU</h3>
                <ul className="list-disc pl-5 text-sm text-[var(--smile-soft)] space-y-1">
                  {person.teaching.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {projects.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-4">
              <FolderGit2 className="w-6 h-6 text-[var(--smile-green)]" />
              Associated Projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj) => (
                <Link
                  key={proj._id}
                  to={`/projects/${proj.slug}`}
                  className="rounded-xl border border-[var(--smile-line)] p-5 hover:border-[var(--smile-green)] transition"
                >
                  <span className="text-xs font-bold uppercase text-[var(--smile-green-text)]">
                    {proj.status}
                  </span>
                  <h3 className="font-bold text-base mt-1">{proj.title}</h3>
                  <p className="text-sm text-[var(--smile-soft)] mt-1 line-clamp-2">{proj.overview}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {publications.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-4">
              <BookOpen className="w-6 h-6 text-[var(--smile-green)]" />
              Publications ({publications.length})
            </h2>
            <ol className="divide-y divide-[var(--smile-line)] border-y border-[var(--smile-line)]">
              {publications.map((pub) => (
                <li key={pub._id} className="py-3.5">
                  <div className="text-xs font-bold text-[var(--smile-green-text)]">
                    {pub.category} {pub.year ? `· ${pub.year}` : ''}
                  </div>
                  <div className="font-semibold text-base mt-0.5">{pub.title}</div>
                  <div className="text-sm text-[var(--smile-soft)]">
                    {(pub.authors || []).join(', ')} — <em>{pub.venue}</em>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </>
  );
}

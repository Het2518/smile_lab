import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Cpu, Eye, Handshake, Target } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';

export function AboutPage() {
  const { bootstrap, isLoading } = useBootstrap();
  if (isLoading || !bootstrap) return <PageSkeleton />;

  const { settings, stats } = bootstrap;
  const about = settings?.about || {};

  return (
    <>
      <PageMeta title="About the Laboratory" description={about.overview} />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9be06a]">
            {settings?.institution}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            About {settings?.shortName || 'SMILE Lab'}
          </h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-4 leading-relaxed">
            {about.overview}
          </p>
        </div>
      </section>

      <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-7">
            <div className="w-11 h-11 rounded-xl bg-[var(--smile-navy)] text-[#5bb02a] flex items-center justify-center mb-4">
              <Eye className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-extrabold mb-2">Vision</h2>
            <p className="text-[var(--smile-soft)] leading-relaxed">{about.vision}</p>
          </div>
          <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-7">
            <div className="w-11 h-11 rounded-xl bg-[var(--smile-navy)] text-[#5bb02a] flex items-center justify-center mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-extrabold mb-2">Mission</h2>
            <p className="text-[var(--smile-soft)] leading-relaxed">{about.mission}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-[var(--smile-line)] p-7">
            <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-3">
              <Compass className="w-6 h-6 text-[var(--smile-green)]" />
              Research Philosophy
            </h2>
            <p className="text-[var(--smile-soft)] leading-relaxed">{about.philosophy}</p>
          </div>
          <div className="rounded-2xl border border-[var(--smile-line)] p-7">
            <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-3">
              <Cpu className="w-6 h-6 text-[var(--smile-green)]" />
              Research Approach
            </h2>
            <p className="text-[var(--smile-soft)] leading-relaxed">{about.approach}</p>
          </div>
        </div>

        {about.objectives?.length > 0 && (
          <div className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-7">
            <h2 className="text-2xl font-extrabold mb-4">Core Research Objectives</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {about.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm sm:text-base">
                  <CheckCircle2 className="w-5 h-5 text-[var(--smile-green)] shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4">
          <div className="border-l-4 border-[var(--smile-green)] pl-4">
            <div className="font-display font-extrabold text-3xl">{stats?.totalPublications || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Indexed Publications</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-4">
            <div className="font-display font-extrabold text-3xl">{stats?.activeProjects || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Research Projects</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-4">
            <div className="font-display font-extrabold text-3xl">{stats?.patents || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Patents</div>
          </div>
          <div className="border-l-4 border-[var(--smile-green)] pl-4">
            <div className="font-display font-extrabold text-3xl">{stats?.teamMembers || 0}</div>
            <div className="text-xs text-[var(--smile-soft)]">Lab Researchers</div>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--smile-navy)] text-white p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold flex items-center gap-2">
              <Handshake className="w-6 h-6 text-[#9be06a]" />
              Academic &amp; Clinical Collaboration
            </h2>
            <p className="text-[#d4ddf5] mt-2 max-w-2xl text-sm sm:text-base">
              {about.collaborationNote}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/facilities"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#4a64a8] text-sm font-semibold hover:bg-[#18306a]"
            >
              Lab Infrastructure
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--smile-green)] text-white text-sm font-semibold hover:opacity-95"
            >
              Collaborate with us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

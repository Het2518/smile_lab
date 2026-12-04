import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Bot,
  Brain,
  Cpu,
  Footprints,
  HeartPulse,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { publicApi } from '../../services/endpoints.js';

const ICONS = {
  activity: Activity,
  brain: Brain,
  footprints: Footprints,
  cpu: Cpu,
  'heart-pulse': HeartPulse,
  'scan-line': ScanLine,
  'shield-check': ShieldCheck,
  bot: Bot,
};

export function ResearchAreasPage() {
  const { data: areas = [], isLoading } = useQuery({
    queryKey: ['research-areas'],
    queryFn: () => publicApi.getResearchAreas(),
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <>
      <PageMeta
        title="Research Areas"
        description="Verified biomedical signal processing, machine learning, neural rehabilitation, gait analysis, and wearable sensor research domains at SMILE Lab."
      />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold">Research Areas</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
            Dedicated research tracks connecting physiological signal acquisition, machine learning, and clinical rehabilitation.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {areas.map((area) => {
            const Icon = ICONS[area.iconKey] || Activity;
            return (
              <Link
                key={area._id}
                to={`/research/${area.slug}`}
                className="group rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6 hover:border-[var(--smile-green)] hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[var(--smile-navy)] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-[#5bb02a]" />
                  </div>
                  <h2 className="text-xl font-bold group-hover:text-[var(--smile-green-text)] transition">
                    {area.title}
                  </h2>
                  <p className="text-sm text-[var(--smile-soft)] mt-2 leading-relaxed">
                    {area.summary}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--smile-line)] flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(area.keywords || []).slice(0, 3).map((kw) => (
                      <span
                        key={kw}
                        className="text-xs px-2 py-0.5 rounded-full bg-[#5bb02a]/12 text-[var(--smile-green-text)] font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--smile-green-text)] shrink-0 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}

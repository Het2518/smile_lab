import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Cpu } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { EmptyState, PageSkeleton } from '../../components/Skeleton.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

export function FacilitiesPage() {
  const { bootstrap } = useBootstrap();
  const { data: facilities = [], isLoading } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => publicApi.getFacilities(),
  });

  if (isLoading) return <PageSkeleton />;
  const gallery = bootstrap?.galleryMedia || [];

  return (
    <>
      <PageMeta
        title="Facilities & Infrastructure"
        description="Biosignal instrumentation, computing workstations, and collaborative rehabilitation capabilities at SMILE Lab, DAU."
      />
      <section className="bg-[var(--smile-navy)] text-white py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold">Facilities &amp; Infrastructure</h1>
          <p className="text-[#d4ddf5] text-base sm:text-lg max-w-3xl mt-3">
            Signal acquisition setups, deep learning computing resources, and collaborative neuro-rehabilitation capabilities supporting SMILE Lab research.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {facilities.length === 0 ? (
          <EmptyState title="No facility entries published yet" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {facilities.map((fac) => (
              <div
                key={fac._id}
                className="rounded-2xl border border-[var(--smile-line)] bg-[var(--smile-surface)] overflow-hidden flex flex-col"
              >
                {fac.imageUrl ? (
                  <img
                    src={resolveAssetUrl(fac.imageUrl)}
                    alt={fac.name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="h-36 bg-[var(--smile-navy)] flex items-center justify-center">
                    <Cpu className="w-10 h-10 text-[#5bb02a]" />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold uppercase text-[var(--smile-green-text)]">
                      {fac.category}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--smile-bg)] border border-[var(--smile-line)]">
                      {fac.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold mb-2">{fac.name}</h2>
                  <p className="text-sm text-[var(--smile-soft)] mb-4">{fac.description}</p>
                  {fac.specifications?.length > 0 && (
                    <ul className="space-y-1.5 text-xs sm:text-sm mt-auto pt-3 border-t border-[var(--smile-line)]">
                      {fac.specifications.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[var(--smile-green)] shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {gallery.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Lab &amp; Conference Gallery</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {gallery.map((img) => (
                <figure
                  key={img._id}
                  className="rounded-2xl border border-[var(--smile-line)] overflow-hidden bg-[var(--smile-bg)]"
                >
                  <img
                    src={resolveAssetUrl(img.url)}
                    alt={img.altText || img.caption}
                    className="w-full h-56 object-cover object-[center_30%]"
                  />
                  <figcaption className="p-3.5 text-xs sm:text-sm text-[var(--smile-soft)]">
                    {img.caption || img.altText}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

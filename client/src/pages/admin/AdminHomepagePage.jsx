import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

export function AdminHomepagePage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({ queryKey: ['admin-settings'], queryFn: adminApi.getSettings });
  const sectionsQuery = useQuery({ queryKey: ['admin-sections'], queryFn: adminApi.getSections });

  const [heroForm, setHeroForm] = useState(null);
  const [tickerText, setTickerText] = useState('');
  const [openingForm, setOpeningForm] = useState(null);
  const [newSection, setNewSection] = useState({
    title: '',
    subtitle: '',
    sectionType: 'custom',
    backgroundStyle: 'default',
    customContent: '',
  });

  useEffect(() => {
    if (settingsQuery.data) {
      setHeroForm(settingsQuery.data.hero || {});
      setTickerText((settingsQuery.data.tickerItems || []).join('\n'));
      setOpeningForm(settingsQuery.data.openingBanner || {});
    }
  }, [settingsQuery.data]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
    queryClient.invalidateQueries({ queryKey: ['admin-sections'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
  };

  const saveSettingsMut = useMutation({
    mutationFn: adminApi.updateSettings,
    onSuccess: () => {
      invalidateAll();
      notify('Homepage configuration saved and published', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const toggleSectionMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateSection(id, data),
    onSuccess: () => {
      invalidateAll();
      notify('Section updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const reorderMut = useMutation({
    mutationFn: adminApi.reorderSections,
    onSuccess: () => {
      invalidateAll();
      notify('Homepage section order updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const createSectionMut = useMutation({
    mutationFn: adminApi.createSection,
    onSuccess: () => {
      invalidateAll();
      setNewSection({
        title: '',
        subtitle: '',
        sectionType: 'custom',
        backgroundStyle: 'default',
        customContent: '',
      });
      notify('Added new homepage section', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const deleteSectionMut = useMutation({
    mutationFn: adminApi.deleteSection,
    onSuccess: () => {
      invalidateAll();
      notify('Section removed', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (settingsQuery.isLoading || sectionsQuery.isLoading || !heroForm || !openingForm) {
    return <PageSkeleton />;
  }

  const sections = sectionsQuery.data || [];

  const moveSection = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    reorderMut.mutate(copy.map((s) => s._id));
  };

  return (
    <div className="space-y-8">
      <PageMeta title="Homepage & Hero Management" />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
          Homepage &amp; Hero Management
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Edit hero messaging, news ticker, openings banner, and reorder or toggle public homepage sections.
        </p>
      </div>

      {/* Hero Editor */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveSettingsMut.mutate({
            hero: heroForm,
            tickerItems: tickerText
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
            openingBanner: openingForm,
          });
        }}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="font-bold text-lg text-[#0b2a5e]">Hero, News Ticker &amp; PhD Opening</h2>
          <button
            type="submit"
            disabled={saveSettingsMut.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saveSettingsMut.isPending ? 'Saving...' : 'Save & Publish'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Hero Heading
            </label>
            <input
              type="text"
              value={heroForm.heading || ''}
              onChange={(e) => setHeroForm({ ...heroForm, heading: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Hero Subheading
            </label>
            <input
              type="text"
              value={heroForm.subheading || ''}
              onChange={(e) => setHeroForm({ ...heroForm, subheading: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
            Hero Description
          </label>
          <textarea
            rows={3}
            value={heroForm.description || ''}
            onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })}
            className="w-full p-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <MediaPicker
            label="Optional Hero Image (shown when biosignal monitor is disabled)"
            value={heroForm.heroImageUrl || ''}
            onChange={(url) => setHeroForm({ ...heroForm, heroImageUrl: url })}
            category="branding"
          />
          <div className="pt-5">
            <label className="inline-flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={heroForm.monitorEnabled !== false}
                onChange={(e) => setHeroForm({ ...heroForm, monitorEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#5bb02a]"
              />
              Display Live Clinical Biosignal Monitor in Hero
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
            News Ticker Items (one announcement per line)
          </label>
          <textarea
            rows={3}
            value={tickerText}
            onChange={(e) => setTickerText(e.target.value)}
            className="w-full p-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#0b2a5e]">
              Homepage Slideshow ({(heroForm.slides || []).length} slides)
            </h3>
            <button
              type="button"
              onClick={() =>
                setHeroForm({
                  ...heroForm,
                  slides: [
                    ...(heroForm.slides || []),
                    {
                      imageUrl: '/uploads/seed/g1.jpg',
                      title: 'New Slide',
                      caption: '',
                      ctaLabel: 'Learn More',
                      ctaHref: '/research',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Slide
            </button>
          </div>
          <div className="space-y-3">
            {(heroForm.slides || []).map((slide, sIdx) => (
              <div
                key={sIdx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-600">
                    Slide #{sIdx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroForm({
                        ...heroForm,
                        slides: heroForm.slides.filter((_, idx) => idx !== sIdx),
                      })
                    }
                    className="text-xs text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <MediaPicker
                  label="Slide Image"
                  value={slide.imageUrl || ''}
                  onChange={(url) => {
                    const next = [...heroForm.slides];
                    next[sIdx] = { ...next[sIdx], imageUrl: url };
                    setHeroForm({ ...heroForm, slides: next });
                  }}
                  category="gallery"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Slide Title"
                    value={slide.title || ''}
                    onChange={(e) => {
                      const next = [...heroForm.slides];
                      next[sIdx] = { ...next[sIdx], title: e.target.value };
                      setHeroForm({ ...heroForm, slides: next });
                    }}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                  <input
                    placeholder="Slide Caption"
                    value={slide.caption || ''}
                    onChange={(e) => {
                      const next = [...heroForm.slides];
                      next[sIdx] = { ...next[sIdx], caption: e.target.value };
                      setHeroForm({ ...heroForm, slides: next });
                    }}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#0b2a5e]">Openings Banner</h3>
            <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(openingForm.isActive)}
                onChange={(e) => setOpeningForm({ ...openingForm, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#5bb02a]"
              />
              Show Opening Banner
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={openingForm.title || ''}
              onChange={(e) => setOpeningForm({ ...openingForm, title: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              placeholder="Stipend"
              value={openingForm.stipend || ''}
              onChange={(e) => setOpeningForm({ ...openingForm, stipend: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              placeholder="Deadline text (e.g. 30 November 2026)"
              value={openingForm.deadlineText || ''}
              onChange={(e) => setOpeningForm({ ...openingForm, deadlineText: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
      </form>

      {/* Sections Ordering & Visibility */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="font-bold text-lg text-[#0b2a5e]">
          Homepage Sections ({sections.length}) — Reorder, Edit, Enable/Disable
        </h2>

        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <div
              key={sec._id}
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                sec.isEnabled ? 'border-slate-200 bg-slate-50/70' : 'border-dashed border-slate-300 opacity-70'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                  <span>#{idx + 1}</span>
                  <span>·</span>
                  <span>{sec.sectionType}</span>
                  <span>·</span>
                  <span>{sec.backgroundStyle}</span>
                </div>
                <input
                  type="text"
                  defaultValue={sec.title}
                  onBlur={(e) => {
                    if (e.target.value !== sec.title) {
                      toggleSectionMut.mutate({ id: sec._id, data: { title: e.target.value } });
                    }
                  }}
                  className="font-bold text-base bg-transparent border-b border-transparent focus:border-[#5bb02a] focus:outline-none w-full mt-1"
                />
                <input
                  type="text"
                  defaultValue={sec.subtitle || ''}
                  placeholder="Section subtitle..."
                  onBlur={(e) => {
                    if (e.target.value !== (sec.subtitle || '')) {
                      toggleSectionMut.mutate({ id: sec._id, data: { subtitle: e.target.value } });
                    }
                  }}
                  className="text-xs text-slate-600 bg-transparent border-b border-transparent focus:border-[#5bb02a] focus:outline-none w-full mt-1"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  title="Move up"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  title="Move down"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleSectionMut.mutate({
                      id: sec._id,
                      data: { isEnabled: !sec.isEnabled },
                    })
                  }
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    sec.isEnabled
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {sec.isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {sec.isEnabled ? 'Visible' : 'Hidden'}
                </button>
                {sec.sectionType === 'custom' && (
                  <button
                    type="button"
                    onClick={() => deleteSectionMut.mutate(sec._id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete custom section"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Custom Section */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newSection.title.trim()) return;
            createSectionMut.mutate({ ...newSection, order: sections.length });
          }}
          className="pt-5 border-t border-slate-200 space-y-3"
        >
          <h3 className="font-bold text-sm text-[#0b2a5e]">Add New Custom Section</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Section Title"
              value={newSection.title}
              onChange={(e) => setNewSection({ ...newSection, title: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              placeholder="Subtitle (optional)"
              value={newSection.subtitle}
              onChange={(e) => setNewSection({ ...newSection, subtitle: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <select
              value={newSection.backgroundStyle}
              onChange={(e) => setNewSection({ ...newSection, backgroundStyle: e.target.value })}
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            >
              <option value="default">Default Background</option>
              <option value="alt">Soft Panel Background</option>
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Custom section body content..."
            value={newSection.customContent}
            onChange={(e) => setNewSection({ ...newSection, customContent: e.target.value })}
            className="w-full p-3 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="submit"
            disabled={createSectionMut.isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Section
          </button>
        </form>
      </div>
    </div>
  );
}

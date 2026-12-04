import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2 } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

export function AdminSettingsPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({ queryKey: ['admin-settings'], queryFn: adminApi.getSettings });
  const navQuery = useQuery({ queryKey: ['admin-nav'], queryFn: adminApi.getNavigation });

  const [form, setForm] = useState(null);
  const [newNav, setNewNav] = useState({ label: '', path: '', location: 'header', order: 9 });

  useEffect(() => {
    if (settingsQuery.data) {
      setForm(settingsQuery.data);
    }
  }, [settingsQuery.data]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
    queryClient.invalidateQueries({ queryKey: ['admin-nav'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
  };

  const saveMut = useMutation({
    mutationFn: adminApi.updateSettings,
    onSuccess: () => {
      invalidate();
      notify('Theme, branding & settings applied to public website', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const addNavMut = useMutation({
    mutationFn: adminApi.createNavigation,
    onSuccess: () => {
      invalidate();
      setNewNav({ label: '', path: '', location: 'header', order: 9 });
      notify('Navigation link added', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const updateNavMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateNavigation(id, data),
    onSuccess: () => {
      invalidate();
      notify('Navigation updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const delNavMut = useMutation({
    mutationFn: adminApi.deleteNavigation,
    onSuccess: () => {
      invalidate();
      notify('Navigation link deleted', 'info');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (settingsQuery.isLoading || navQuery.isLoading || !form) return <PageSkeleton />;
  const navItems = navQuery.data || [];

  return (
    <div className="space-y-8">
      <PageMeta title="Theme & Website Settings" />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">
          Theme, Branding &amp; Site Configuration
        </h1>
        <p className="text-sm text-slate-600">
          Customize logo, brand colors, typography, contact info, footer, SEO metadata, and navigation menus.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMut.mutate({
            labName: form.labName,
            shortName: form.shortName,
            tagline: form.tagline,
            institution: form.institution,
            location: form.location,
            logoUrl: form.logoUrl,
            faviconUrl: form.logoUrl,
            colors: form.colors,
            typography: form.typography,
            contact: form.contact,
            footer: form.footer,
            seo: form.seo,
          });
        }}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="font-bold text-lg text-[#0b2a5e]">Identity, Colors &amp; Typography</h2>
          <button
            type="submit"
            disabled={saveMut.isPending}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saveMut.isPending ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Lab Name</label>
            <input
              type="text"
              value={form.labName || ''}
              onChange={(e) => setForm({ ...form, labName: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Short Name</label>
            <input
              type="text"
              value={form.shortName || ''}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <MediaPicker
          label="Website Logo (updates Navbar, Footer, and Favicon globally)"
          value={form.logoUrl || ''}
          onChange={(url) => setForm({ ...form, logoUrl: url })}
          category="branding"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { key: 'primaryNavy', label: 'Primary Navy' },
            { key: 'accentGreen', label: 'Accent Green' },
            { key: 'signalCyan', label: 'Signal Cyan' },
            { key: 'accentBlue', label: 'Accent Blue' },
          ].map((c) => (
            <div key={c.key} className="rounded-xl border border-slate-200 p-3">
              <label className="block text-xs font-bold text-slate-600 mb-2">{c.label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.colors?.[c.key] || '#0b2a5e'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      colors: { ...form.colors, [c.key]: e.target.value },
                    })
                  }
                  className="w-10 h-9 rounded border border-slate-300 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-600">{form.colors?.[c.key]}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Display Font
            </label>
            <select
              value={form.typography?.displayFont || 'Red Hat Display'}
              onChange={(e) =>
                setForm({
                  ...form,
                  typography: { ...form.typography, displayFont: e.target.value },
                })
              }
              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Red Hat Display">Red Hat Display</option>
              <option value="Inter">Inter</option>
              <option value="Space Grotesk">Space Grotesk</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Body Font
            </label>
            <select
              value={form.typography?.bodyFont || 'Red Hat Text'}
              onChange={(e) =>
                setForm({
                  ...form,
                  typography: { ...form.typography, bodyFont: e.target.value },
                })
              }
              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Red Hat Text">Red Hat Text</option>
              <option value="Inter">Inter</option>
              <option value="Source Sans 3">Source Sans 3</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-4">
          <h3 className="font-bold text-base text-[#0b2a5e]">Contact &amp; Footer Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="Official Email"
              value={form.contact?.email || ''}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
              }
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              placeholder="Official Phone"
              value={form.contact?.phone || ''}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })
              }
              className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <input
            placeholder="Institutional Address"
            value={form.contact?.address || ''}
            onChange={(e) =>
              setForm({ ...form, contact: { ...form.contact, address: e.target.value } })
            }
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
          />
          <input
            placeholder="Footer Copyright Text"
            value={form.footer?.copyrightText || ''}
            onChange={(e) =>
              setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })
            }
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <h3 className="font-bold text-base text-[#0b2a5e]">SEO Metadata</h3>
          <input
            placeholder="Default Page Title"
            value={form.seo?.defaultTitle || ''}
            onChange={(e) =>
              setForm({ ...form, seo: { ...form.seo, defaultTitle: e.target.value } })
            }
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Default Meta Description"
            value={form.seo?.defaultDescription || ''}
            onChange={(e) =>
              setForm({ ...form, seo: { ...form.seo, defaultDescription: e.target.value } })
            }
            className="w-full p-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </form>

      {/* Navigation Menus */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="font-bold text-lg text-[#0b2a5e]">Navigation Menus</h2>
        <div className="space-y-2">
          {navItems.map((nav) => (
            <div
              key={nav._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-[#0b2a5e]">
                  {nav.location}
                </span>
                <strong>{nav.label}</strong>
                <span className="text-xs font-mono text-slate-500">{nav.path}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateNavMut.mutate({ id: nav._id, data: { isVisible: !nav.isVisible } })
                  }
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    nav.isVisible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {nav.isVisible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => delNavMut.mutate(nav._id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newNav.label || !newNav.path) return;
            addNavMut.mutate(newNav);
          }}
          className="pt-4 border-t border-slate-200 flex flex-wrap gap-3 items-center"
        >
          <input
            required
            placeholder="Label"
            value={newNav.label}
            onChange={(e) => setNewNav({ ...newNav, label: e.target.value })}
            className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Path (e.g. /research)"
            value={newNav.path}
            onChange={(e) => setNewNav({ ...newNav, path: e.target.value })}
            className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
          />
          <select
            value={newNav.location}
            onChange={(e) => setNewNav({ ...newNav, location: e.target.value })}
            className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
          >
            <option value="header">Header</option>
            <option value="footer">Footer</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Menu Link
          </button>
        </form>
      </div>
    </div>
  );
}

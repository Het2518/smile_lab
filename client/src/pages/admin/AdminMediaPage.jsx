import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { PageSkeleton } from '../../components/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage, resolveAssetUrl } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

export function AdminMediaPage() {
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState('');
  const [category, setCategory] = useState('gallery');
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);

  const mediaQuery = useQuery({
    queryKey: ['admin-media', kind],
    queryFn: () => adminApi.getMedia({ kind: kind || undefined, limit: 60 }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-media'] });
    queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const metaMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateMediaMeta(id, data),
    onSuccess: () => {
      invalidate();
      notify('Media metadata updated', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await adminApi.uploadMedia(file, {
        category,
        altText: altText || file.name,
        caption: altText || '',
      });
      setAltText('');
      invalidate();
      notify('File uploaded and validated securely', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleReplace = async (id, file) => {
    if (!file) return;
    try {
      await adminApi.replaceMedia(id, file);
      invalidate();
      notify('File replaced across all references', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (item) => {
    try {
      await adminApi.deleteMedia(item._id, false);
      invalidate();
      notify('File deleted', 'info');
    } catch (err) {
      if (err?.response?.status === 409) {
        const msg = err.response.data?.error?.message || 'File is referenced.';
        if (window.confirm(`${msg}\n\nForce delete anyway?`)) {
          try {
            await adminApi.deleteMedia(item._id, true);
            invalidate();
            notify('File deleted (forced)', 'info');
          } catch (forceErr) {
            notify(getErrorMessage(forceErr), 'error');
          }
        }
      } else {
        notify(getErrorMessage(err), 'error');
      }
    }
  };

  if (mediaQuery.isLoading) return <PageSkeleton />;
  const items = mediaQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <PageMeta title="Media Library" />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2a5e]">Media Library</h1>
        <p className="text-sm text-slate-600">
          Centralized upload, magic-byte validation, metadata editing, safe replacement, and deletion checks.
        </p>
      </div>

      {/* Upload Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
          >
            <option value="gallery">Gallery</option>
            <option value="profile">Profile</option>
            <option value="project">Project</option>
            <option value="publication">Publication PDF</option>
            <option value="branding">Branding / Logo</option>
            <option value="facility">Facility</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
            Alt Text / Caption
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Describe image or document..."
            className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <label className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-lg bg-[#5bb02a] text-white text-sm font-semibold cursor-pointer hover:opacity-95">
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload Image or PDF'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {[
          { id: '', label: 'All Files' },
          { id: 'image', label: 'Images' },
          { id: 'pdf', label: 'PDFs' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setKind(f.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              kind === f.id ? 'bg-[#0b2a5e] text-white border-[#0b2a5e]' : 'bg-white border-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item._id}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
          >
            {item.kind === 'image' ? (
              <img
                src={resolveAssetUrl(item.url)}
                alt={item.altText}
                className="w-full h-44 object-cover bg-slate-100"
              />
            ) : (
              <div className="h-44 bg-slate-100 flex flex-col items-center justify-center text-slate-600 gap-2">
                <FileText className="w-10 h-10 text-[#0b2a5e]" />
                <span className="text-xs font-bold">PDF DOCUMENT</span>
              </div>
            )}

            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold uppercase text-[#2f7d12]">{item.category}</span>
                <span>{Math.round(item.size / 1024)} KB</span>
              </div>
              <div className="text-xs font-mono text-slate-600 truncate">{item.url}</div>
              <input
                type="text"
                defaultValue={item.altText}
                placeholder="Alt text..."
                onBlur={(e) => {
                  if (e.target.value !== item.altText) {
                    metaMut.mutate({ id: item._id, data: { altText: e.target.value } });
                  }
                }}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <label className="inline-flex items-center gap-1 font-semibold text-[#0b2a5e] cursor-pointer hover:underline">
                  <RefreshCw className="w-3.5 h-3.5" /> Replace
                  <input
                    type="file"
                    accept={item.kind === 'pdf' ? 'application/pdf' : 'image/*'}
                    onChange={(e) => handleReplace(item._id, e.target.files?.[0])}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

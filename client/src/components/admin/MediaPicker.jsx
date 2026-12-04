import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, FolderOpen, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage, resolveAssetUrl } from '../../services/api.js';
import { adminApi } from '../../services/endpoints.js';

export function MediaPicker({
  label = 'Media Asset',
  value,
  onChange,
  accept = 'image/*',
  kind = 'image',
  category = 'other',
}) {
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const mediaQuery = useQuery({
    queryKey: ['admin-media', kind],
    queryFn: () => adminApi.getMedia({ kind, limit: 50 }),
    enabled: modalOpen,
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await adminApi.uploadMedia(file, {
        category,
        altText: file.name,
      });
      onChange(uploaded.url);
      queryClient.invalidateQueries({ queryKey: ['admin-media'] });
      notify('File uploaded securely', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/... or URL"
          className="flex-1 min-w-[180px] min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
        />

        <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#0b2a5e] text-white text-xs font-semibold cursor-pointer hover:opacity-95">
          <Upload className="w-3.5 h-3.5" />
          {uploading ? 'Uploading...' : 'Upload'}
          <input
            type="file"
            accept={accept}
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50 cursor-pointer"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          Library
        </button>
      </div>

      {value && kind === 'image' && (
        <div className="flex items-center gap-3 pt-1">
          <img
            src={resolveAssetUrl(value)}
            alt="Selected preview"
            className="h-14 w-14 rounded-lg object-cover border border-slate-200 bg-white"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-xs text-rose-600 hover:underline cursor-pointer"
          >
            Clear image
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-base">Select from Media Library ({kind})</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(mediaQuery.data?.data || []).map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    onChange(item.url);
                    setModalOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 p-2 text-left hover:border-[#5bb02a] transition cursor-pointer"
                >
                  {item.kind === 'image' ? (
                    <img
                      src={resolveAssetUrl(item.url)}
                      alt={item.altText}
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                  ) : (
                    <div className="w-full h-24 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 mb-2">
                      PDF
                    </div>
                  )}
                  <div className="text-xs font-semibold truncate">{item.originalName}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

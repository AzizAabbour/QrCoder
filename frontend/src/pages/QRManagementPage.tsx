import { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import * as Switch from '@radix-ui/react-switch';
import {
  Check,
  Copy,
  Download,
  Edit2,
  ExternalLink,
  Search,
  Trash2,
} from 'lucide-react';
import { api, formatBytes, getPublicQRUrl, QRFile } from '../lib/api';

export function QRManagementPage({ mode = 'qr' }: { mode?: 'qr' | 'files' }) {
  const [files, setFiles] = useState<QRFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const canvasRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const loadFiles = () => {
    setLoading(true);
    api
      .listFiles()
      .then((res) => setFiles(res.files))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const filtered = useMemo(() => {
    return files.filter((f) => {
      const matchesSearch =
        f.title.toLowerCase().includes(search.toLowerCase()) ||
        f.original_name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (typeFilter === 'all') return true;
      if (typeFilter === 'image') return f.mime_type.startsWith('image/');
      if (typeFilter === 'video') return f.mime_type.startsWith('video/');
      if (typeFilter === 'pdf') return f.file_ext === 'pdf';
      return !f.mime_type.startsWith('image/') && !f.mime_type.startsWith('video/') && f.file_ext !== 'pdf';
    });
  }, [files, search, typeFilter]);

  const handleToggleActive = async (file: QRFile) => {
    const res = await api.updateFile(file.id, { is_active: !file.is_active });
    setFiles((prev) => prev.map((f) => (f.id === file.id ? res.file : f)));
  };

  const handleRename = async (id: string) => {
    if (!editTitle.trim()) return;
    const res = await api.updateFile(id, { title: editTitle.trim() });
    setFiles((prev) => prev.map((f) => (f.id === id ? res.file : f)));
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    await api.deleteFile(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleCopy = async (file: QRFile) => {
    await navigator.clipboard.writeText(getPublicQRUrl(file.short_code));
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadQR = (file: QRFile) => {
    const container = canvasRefs.current[file.id];
    const canvas = container?.querySelector('canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${file.title.replace(/\.[^/.]+$/, '')}-qr.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#111111]">
          {mode === 'qr' ? 'My QR Codes' : 'My Files'}
        </h1>
        <p className="text-sm text-neutral-500">
          Search, filter, rename, download, or toggle your QR codes.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by file name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#FE2C55]"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-[#FE2C55]"
        >
          <option value="all">All Formats</option>
          <option value="image">Images</option>
          <option value="pdf">PDF</option>
          <option value="video">Videos</option>
          <option value="other">Office & Other</option>
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-neutral-500">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-neutral-100 bg-white p-12 text-center shadow-soft">
          <p className="text-sm text-neutral-500">No matching files found.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((file) => {
            const url = getPublicQRUrl(file.short_code);
            return (
              <div
                key={file.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-100 bg-white p-5 shadow-soft"
              >
                <div className="flex items-start gap-4">
                  <div
                    ref={(el) => {
                      canvasRefs.current[file.id] = el;
                    }}
                    className="shrink-0 rounded-xl border border-neutral-100 bg-[#FFF1F4]/40 p-2"
                  >
                    <QRCodeCanvas
                      value={url}
                      size={76}
                      fgColor={file.qr_fg_color}
                      bgColor={file.qr_bg_color}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    {editingId === file.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-lg border border-[#FE2C55] px-2 py-1 text-xs outline-none"
                        />
                        <button
                          onClick={() => handleRename(file.id)}
                          className="rounded-lg bg-[#FE2C55] px-2 py-1 text-xs font-bold text-white"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-sm font-bold text-[#111111]">
                          {file.title}
                        </h3>
                        <button
                          onClick={() => {
                            setEditingId(file.id);
                            setEditTitle(file.title);
                          }}
                          className="text-neutral-400 hover:text-[#FE2C55]"
                          title="Rename"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {file.file_ext.toUpperCase()} • {formatBytes(file.file_size)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#FE2C55]">
                      {file.scan_count} scans
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
                  <div className="flex items-center gap-2">
                    <Switch.Root
                      checked={file.is_active}
                      onCheckedChange={() => handleToggleActive(file)}
                      className="relative h-5 w-9 cursor-pointer rounded-full bg-neutral-200 transition data-[state=checked]:bg-[#FE2C55]"
                    >
                      <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-4" />
                    </Switch.Root>
                    <span className="text-xs font-medium text-neutral-600">
                      {file.is_active ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopy(file)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-[#FFF1F4] hover:text-[#FE2C55]"
                      title="Copy Link"
                    >
                      {copiedId === file.id ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDownloadQR(file)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-[#FFF1F4] hover:text-[#FE2C55]"
                      title="Download QR PNG"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-[#FFF1F4] hover:text-[#FE2C55]"
                      title="Open Public Viewer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      onClick={() => handleDelete(file.id)}
                      className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

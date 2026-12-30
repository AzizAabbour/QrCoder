import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, FileText, Loader2, Share2 } from 'lucide-react';
import { Logo } from '../components/Logo';
import { api, formatBytes, getRawFileUrl, QRFile } from '../lib/api';

export function PublicViewerPage() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [file, setFile] = useState<QRFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shortCode) return;
    api
      .getPublicFile(shortCode)
      .then((res) => setFile(res.file))
      .catch((err) => setError(err instanceof Error ? err.message : 'File not found'))
      .finally(() => setLoading(false));
  }, [shortCode]);

  const handleShare = async () => {
    if (!file) return;
    if (navigator.share) {
      await navigator.share({
        title: file.title,
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#FE2C55]" />
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF1F4]/40 px-4 text-center">
        <Logo className="text-2xl" />
        <h1 className="mt-6 text-xl font-bold text-[#111111]">
          QR Code Unavailable
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {error || 'This file is no longer available.'}
        </p>
      </div>
    );
  }

  const rawUrl = getRawFileUrl(file.short_code, false);
  const downloadUrl = getRawFileUrl(file.short_code, true);
  const isImage = file.mime_type.startsWith('image/');
  const isVideo = file.mime_type.startsWith('video/');
  const isPdf = file.file_ext === 'pdf' || file.mime_type === 'application/pdf';

  return (
    <div className="min-h-screen bg-[#FFF1F4]/30 flex flex-col">
      <header className="border-b border-neutral-100 bg-white px-4 py-3.5">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Logo className="text-xl" />
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-bold text-[#111111] hover:bg-neutral-50"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
            <a
              href={downloadUrl}
              download={file.original_name}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FE2C55] px-3.5 py-2 text-xs font-bold text-white shadow-pink hover:bg-[#E02449]"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto flex-1 w-full max-w-4xl p-4 sm:p-6">
        <div className="rounded-3xl border border-neutral-100 bg-white p-4 shadow-card sm:p-6">
          <div className="mb-4 border-b border-neutral-100 pb-4">
            <h1 className="text-lg font-extrabold text-[#111111] break-words">
              {file.title}
            </h1>
            <p className="mt-1 text-xs text-neutral-500">
              {file.file_ext.toUpperCase()} • {formatBytes(file.file_size)}
            </p>
          </div>

          {isImage && (
            <div className="flex justify-center rounded-2xl bg-neutral-50 p-2">
              <img
                src={rawUrl}
                alt={file.title}
                className="max-h-[70vh] rounded-xl object-contain"
              />
            </div>
          )}

          {isVideo && (
            <video
              src={rawUrl}
              controls
              playsInline
              className="w-full max-h-[70vh] rounded-2xl bg-black"
            />
          )}

          {isPdf && (
            <iframe
              src={rawUrl}
              title={file.title}
              className="h-[72vh] w-full rounded-2xl border border-neutral-100"
            />
          )}

          {!isImage && !isVideo && !isPdf && (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF1F4]/40 py-14 px-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#FE2C55] shadow-soft">
                <FileText className="h-8 w-8" />
              </div>
              <p className="mt-4 text-sm font-bold text-[#111111]">
                {file.original_name}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Tap Download below to open this {file.file_ext.toUpperCase()} file on your device.
              </p>
              <a
                href={downloadUrl}
                download={file.original_name}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#FE2C55] px-6 py-3 text-sm font-bold text-white shadow-pink hover:bg-[#E02449]"
              >
                <Download className="h-4 w-4" />
                Download File
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

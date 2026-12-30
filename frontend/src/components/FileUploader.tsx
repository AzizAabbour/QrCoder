import React, { useRef, useState } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Share2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { api, formatBytes, getPublicQRUrl, QRFile } from '../lib/api';

interface FileUploaderProps {
  onUploaded?: (file: QRFile) => void;
}

export function FileUploader({ onUploaded }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const qrCanvasRef = useRef<HTMLDivElement>(null);
  const qrSvgRef = useRef<HTMLDivElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [fgColor, setFgColor] = useState('#111111');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<QRFile | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileSelect = (file: File) => {
    setError(null);
    setSelectedFile(file);
    setTitle(file.name);
    setUploadedFile(null);
    if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setTitle('');
    setUploadedFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title || selectedFile.name);
      formData.append('qr_fg_color', fgColor);
      formData.append('qr_bg_color', bgColor);

      const res = await api.uploadFile(formData);
      setUploadedFile(res.file);
      onUploaded?.(res.file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const publicUrl = uploadedFile ? getPublicQRUrl(uploadedFile.short_code) : '';

  const downloadPng = () => {
    const canvas = qrCanvasRef.current?.querySelector('canvas');
    if (!canvas || !uploadedFile) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${uploadedFile.title.replace(/\.[^/.]+$/, '')}-qr.png`;
    a.click();
  };

  const downloadSvg = () => {
    const svg = qrSvgRef.current?.querySelector('svg');
    if (!svg || !uploadedFile) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${uploadedFile.title.replace(/\.[^/.]+$/, '')}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyLink = async () => {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLink = async () => {
    if (!publicUrl || !uploadedFile) return;
    if (navigator.share) {
      await navigator.share({
        title: uploadedFile.title,
        text: `Scan or open ${uploadedFile.title} on QRCoder`,
        url: publicUrl,
      });
    } else {
      await copyLink();
    }
  };

  return (
    <div className="space-y-6">
      {!uploadedFile ? (
        <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft sm:p-8">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
              dragActive
                ? 'border-[#FE2C55] bg-[#FFF1F4]'
                : 'border-neutral-200 bg-[#FFF1F4]/30 hover:border-[#FE2C55]/50 hover:bg-[#FFF1F4]/60'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF1F4] text-[#FE2C55]">
              <UploadCloud className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#111111]">
              Drag & drop your file here, or click to browse
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Supports Images, PDF, Word, Excel, PowerPoint, Videos (MP4/MOV/WEBM) up to 50 MB
            </p>
          </div>

          {selectedFile && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-col gap-4 rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  {previewUrl && selectedFile.type.startsWith('image/') ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="h-14 w-14 rounded-xl object-cover border border-neutral-200"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FFF1F4] text-[#FE2C55]">
                      <FileText className="h-6 w-6" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-[#111111] break-all">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {formatBytes(selectedFile.size)} • {selectedFile.type || 'File'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                    QR Label / Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-[#FE2C55]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                    QR Foreground
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-1.5">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="text-xs font-mono text-neutral-600">{fgColor}</span>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                    QR Background
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-1.5">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="text-xs font-mono text-neutral-600">{bgColor}</span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FE2C55] py-3.5 text-sm font-bold text-white shadow-pink hover:bg-[#E02449] disabled:opacity-60 transition"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading & Generating QR...
                  </>
                ) : (
                  'Upload & Generate QR Code'
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              QR Code Ready
            </span>
            <h3 className="mt-3 text-xl font-extrabold text-[#111111]">
              {uploadedFile.title}
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              {formatBytes(uploadedFile.file_size)} • Scan with any smartphone camera
            </p>

            {/* High-res hidden canvas for PNG export (1024px) */}
            <div ref={qrCanvasRef} className="hidden">
              <QRCodeCanvas
                value={publicUrl}
                size={1024}
                fgColor={uploadedFile.qr_fg_color}
                bgColor={uploadedFile.qr_bg_color}
                level="H"
                includeMargin
              />
            </div>

            {/* Visible SVG + SVG export */}
            <div
              ref={qrSvgRef}
              className="my-6 rounded-3xl border border-neutral-100 bg-[#FFF1F4]/40 p-6 shadow-soft"
            >
              <QRCodeSVG
                value={publicUrl}
                size={220}
                fgColor={uploadedFile.qr_fg_color}
                bgColor={uploadedFile.qr_bg_color}
                level="H"
                includeMargin
              />
            </div>

            <div className="flex w-full max-w-md items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2">
              <input
                type="text"
                readOnly
                value={publicUrl}
                className="w-full bg-transparent text-xs font-mono text-neutral-700 outline-none"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111111] shadow-sm hover:text-[#FE2C55]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={downloadPng}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FE2C55] px-4 py-2.5 text-xs font-bold text-white shadow-pink hover:bg-[#E02449] transition"
              >
                <Download className="h-4 w-4" />
                Download High-Res PNG
              </button>
              <button
                type="button"
                onClick={downloadSvg}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-bold text-[#111111] hover:border-[#FE2C55]/40 transition"
              >
                <Download className="h-4 w-4" />
                Download SVG
              </button>
              <button
                type="button"
                onClick={shareLink}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-bold text-[#111111] hover:bg-[#FFF1F4] transition"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-neutral-600 hover:text-[#FE2C55]"
              >
                Upload Another File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

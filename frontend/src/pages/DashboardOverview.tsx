import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Files,
  HardDrive,
  Plus,
  QrCode,
  ScanLine,
} from 'lucide-react';
import { AnalyticsResponse, api, formatBytes, QRFile } from '../lib/api';

export function DashboardOverview() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [files, setFiles] = useState<QRFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAnalytics(), api.listFiles()])
      .then(([a, f]) => {
        setAnalytics(a);
        setFiles(f.files);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-neutral-500">Loading dashboard...</div>;
  }

  const summary = analytics?.summary;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111111]">Dashboard</h1>
          <p className="text-sm text-neutral-500">
            Overview of your uploaded files, QR codes, and scan activity.
          </p>
        </div>
        <Link
          to="/dashboard/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FE2C55] px-4 py-2.5 text-sm font-bold text-white shadow-pink hover:bg-[#E02449] transition"
        >
          <Plus className="h-4 w-4" />
          Upload File
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Uploaded Files',
            value: summary?.totalFiles ?? 0,
            icon: Files,
          },
          {
            label: 'Generated QR Codes',
            value: summary?.activeQRCodes ?? 0,
            icon: QrCode,
          },
          {
            label: 'Total QR Scans',
            value: summary?.totalScans ?? 0,
            icon: ScanLine,
          },
          {
            label: 'Storage Usage',
            value: formatBytes(summary?.totalStorageBytes ?? 0),
            icon: HardDrive,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-500">
                {card.label}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1F4] text-[#FE2C55]">
                <card.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#111111]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Uploads & Recent QR Codes */}
      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#111111]">Recent Uploads & QR Codes</h2>
          <Link
            to="/dashboard/qr-codes"
            className="text-xs font-bold text-[#FE2C55] hover:underline"
          >
            View all
          </Link>
        </div>

        {files.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-neutral-500">No files uploaded yet.</p>
            <Link
              to="/dashboard/upload"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#FE2C55] hover:underline"
            >
              Upload your first file
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {files.slice(0, 5).map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between py-3.5 gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#111111] truncate">
                    {file.title}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {file.file_ext.toUpperCase()} • {formatBytes(file.file_size)}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs font-semibold text-neutral-600">
                    {file.scan_count} scans
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      file.is_active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-neutral-100 text-neutral-500'
                    }`}
                  >
                    {file.is_active ? 'Active' : 'Paused'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

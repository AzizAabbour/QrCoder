import { useEffect, useState } from 'react';
import { Calendar, ScanLine, Smartphone, TrendingUp } from 'lucide-react';
import { AnalyticsResponse, api } from '../lib/api';

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-neutral-500">Loading analytics...</div>;
  }

  if (!data) return null;

  const maxScans = Math.max(...data.last7Days.map((d) => d.scans), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#111111]">Analytics</h1>
        <p className="text-sm text-neutral-500">
          Real-time QR code scan performance and device history.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Scans', value: data.summary.totalScans, icon: ScanLine },
          { label: 'Daily Scans (24h)', value: data.summary.dailyScans, icon: TrendingUp },
          { label: 'Weekly Scans (7d)', value: data.summary.weeklyScans, icon: Calendar },
          { label: 'Monthly Scans (30d)', value: data.summary.monthlyScans, icon: Smartphone },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-500">{item.label}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1F4] text-[#FE2C55]">
                <item.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#111111]">{item.value}</p>
          </div>
        ))}
      </div>

      {/* 7-Day Bar Chart */}
      <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft">
        <h2 className="text-base font-bold text-[#111111]">Scans — Last 7 Days</h2>
        <div className="mt-6 flex h-48 items-end gap-3">
          {data.last7Days.map((day) => {
            const heightPct = Math.round((day.scans / maxScans) * 100);
            return (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs font-bold text-[#111111]">{day.scans}</span>
                <div className="flex h-32 w-full items-end rounded-xl bg-[#FFF1F4]/60 p-1">
                  <div
                    className="w-full rounded-lg bg-[#FE2C55] transition-all duration-300"
                    style={{ height: `${Math.max(heightPct, day.scans > 0 ? 12 : 4)}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-neutral-500">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top QR Codes & Recent Scan History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft">
          <h2 className="text-base font-bold text-[#111111] mb-4">Most Scanned QR Codes</h2>
          {data.topQRCodes.length === 0 ? (
            <p className="text-sm text-neutral-500">No QR codes yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topQRCodes.map((qr) => (
                <div
                  key={qr.id}
                  className="flex items-center justify-between rounded-xl bg-neutral-50 px-4 py-3"
                >
                  <span className="text-sm font-semibold text-[#111111] truncate pr-4">
                    {qr.title}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#FFF1F4] px-3 py-1 text-xs font-bold text-[#FE2C55]">
                    {qr.scan_count} scans
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft">
          <h2 className="text-base font-bold text-[#111111] mb-4">Recent Scan History</h2>
          {data.recentScans.length === 0 ? (
            <p className="text-sm text-neutral-500">No scans recorded yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {data.recentScans.slice(0, 8).map((ev) => (
                <div key={ev.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="min-w-0 pr-3">
                    <p className="font-semibold text-[#111111] truncate">{ev.file_title}</p>
                    <p className="text-neutral-500">{ev.device_type}</p>
                  </div>
                  <span className="shrink-0 text-neutral-400">
                    {new Date(ev.scanned_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

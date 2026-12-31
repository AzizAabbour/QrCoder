import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Accordion from '@radix-ui/react-accordion';
import {
  ArrowRight,
  ChevronDown,
  FileImage,
  FileSpreadsheet,
  FileText,
  Film,
  Lock,
  QrCode,
  ScanLine,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { InstallAppButton } from '../components/PWAInstallPrompt';
import { useAuth } from '../context/AuthContext';

const FORMATS = [
  { name: 'Images', ext: 'JPG, PNG, WEBP, GIF, SVG', icon: FileImage },
  { name: 'PDF Documents', ext: 'PDF', icon: FileText },
  { name: 'Microsoft Word', ext: 'DOC, DOCX', icon: FileText },
  { name: 'Microsoft Excel', ext: 'XLS, XLSX', icon: FileSpreadsheet },
  { name: 'PowerPoint', ext: 'PPT, PPTX', icon: FileText },
  { name: 'Videos', ext: 'MP4, MOV, WEBM', icon: Film },
];

const FAQS = [
  {
    q: 'Do smartphone users need to install an app to view my file?',
    a: 'No. Anyone can scan your QR code with their default iPhone or Android camera and immediately view or download the file in their mobile browser.',
  },
  {
    q: 'What file types and sizes are supported?',
    a: 'QRCoder supports images (JPG, PNG, WEBP, GIF, SVG), PDFs, Word, Excel, PowerPoint, and videos (MP4, MOV, WEBM) up to 50 MB per file.',
  },
  {
    q: 'Can I customize the QR code colors and download in high resolution?',
    a: 'Yes. You can customize foreground and background colors and export your QR code as a crisp high-resolution PNG or scalable SVG.',
  },
  {
    q: 'Can I disable or delete a QR code later?',
    a: 'Yes. From your QRCoder dashboard, you can rename, pause/reactivate, or permanently delete any QR code at any time.',
  },
];

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-neutral-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo className="text-2xl" />
          <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-700 md:flex">
            <a href="#how-it-works" className="hover:text-[#FE2C55] transition">
              How It Works
            </a>
            <a href="#formats" className="hover:text-[#FE2C55] transition">
              Formats
            </a>
            <a href="#features" className="hover:text-[#FE2C55] transition">
              Features
            </a>
            <a href="#faq" className="hover:text-[#FE2C55] transition">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <InstallAppButton className="sm:hidden" />
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FE2C55] px-4 py-2.5 text-sm font-semibold text-white shadow-pink hover:bg-[#E02449] transition"
              >
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111111] hover:bg-[#FFF1F4] hover:text-[#FE2C55] transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FE2C55] px-4 py-2.5 text-sm font-semibold text-white shadow-pink hover:bg-[#E02449] transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF1F4]/70 via-white to-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FE2C55]/20 bg-[#FFF1F4] px-3.5 py-1.5 text-xs font-semibold text-[#FE2C55]">
                <Sparkles className="h-3.5 w-3.5" />
                Instant File-to-QR Platform
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-[#111111] sm:text-5xl lg:text-6xl">
                Turn Any File Into a{' '}
                <span className="text-[#FE2C55]">QR Code.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-600">
                Upload your files, generate QR codes, and share everything
                instantly with one scan. Built for speed, security, and
                effortless mobile viewing.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={user ? '/dashboard/upload' : '/auth?mode=register'}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#FE2C55] px-6 py-3.5 text-base font-bold text-white shadow-pink hover:bg-[#E02449] transition"
                >
                  Generate Your QR Code
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-6 py-3.5 text-base font-semibold text-[#111111] hover:border-[#FE2C55]/40 hover:bg-[#FFF1F4]/50 transition"
                >
                  Explore Features
                </a>
              </div>
              <div className="mt-8 flex items-center gap-6 text-xs font-medium text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#FE2C55]" />
                  Unguessable URLs
                </span>
                <span className="flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-[#FE2C55]" />
                  No App Required to Scan
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-[#FE2C55]" />
                  PWA Ready
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: 'easeOut' }}
              className="relative"
            >
              <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-card sm:p-8">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F4] text-[#FE2C55]">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#111111]">
                        Product-Brochure-2026.pdf
                      </p>
                      <p className="text-xs text-neutral-500">
                        2.4 MB • Ready to scan
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    Active
                  </span>
                </div>
                <div className="my-6 flex flex-col items-center justify-center rounded-2xl bg-[#FFF1F4]/60 p-8">
                  <div className="rounded-2xl bg-white p-4 shadow-soft">
                    <QrCode className="h-36 w-36 text-[#111111]" strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 text-xs font-medium text-neutral-500">
                    Scan with any smartphone camera
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-neutral-50 p-3 text-center">
                    <p className="text-xs text-neutral-500">Total Scans</p>
                    <p className="text-lg font-extrabold text-[#111111]">1,284</p>
                  </div>
                  <div className="rounded-xl bg-[#FFF1F4] p-3 text-center">
                    <p className="text-xs text-[#FE2C55]">Export Format</p>
                    <p className="text-lg font-extrabold text-[#FE2C55]">PNG / SVG</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#111111] sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-3 text-neutral-600">
              Three simple steps from file upload to smartphone scan.
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Upload Your File',
                desc: 'Drag and drop images, PDFs, Office documents, or videos into QRCoder.',
                icon: UploadCloud,
              },
              {
                step: '02',
                title: 'Generate & Customize QR',
                desc: 'Get an instant, permanent QR code. Customize colors and download in PNG or SVG.',
                icon: QrCode,
              },
              {
                step: '03',
                title: 'Scan & View Anywhere',
                desc: 'Anyone scans with their phone camera to view or download your file immediately.',
                icon: ScanLine,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-neutral-100 bg-white p-8 shadow-soft hover:border-[#FE2C55]/30 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1F4] text-[#FE2C55]">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-extrabold text-neutral-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported File Formats */}
      <section id="formats" className="bg-[#FFF1F4]/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#111111] sm:text-4xl">
              Supported File Formats
            </h2>
            <p className="mt-3 text-neutral-600">
              Share virtually any document, media, or presentation.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FORMATS.map((fmt) => (
              <div
                key={fmt.name}
                className="flex items-center gap-4 rounded-2xl border border-white bg-white p-5 shadow-soft"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF1F4] text-[#FE2C55]">
                  <fmt.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-[#111111]">{fmt.name}</h3>
                  <p className="text-xs font-medium text-neutral-500">{fmt.ext}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features & Why Choose QRCoder */}
      <section id="features" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#111111] sm:text-4xl">
              Why Choose QRCoder?
            </h2>
            <p className="mt-3 text-neutral-600">
              Built like a modern SaaS platform for reliability, analytics, and speed.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Mobile-First Viewer',
                desc: 'Images, PDFs, and videos open in a clean, fast, responsive viewer on any smartphone.',
                icon: Smartphone,
              },
              {
                title: 'Real-Time Scan Analytics',
                desc: 'Track total, daily, weekly, and monthly scans along with device breakdowns.',
                icon: Zap,
              },
              {
                title: 'Secure & Unguessable URLs',
                desc: 'Every file gets a cryptographically random URL, rate limiting, and active/inactive controls.',
                icon: Lock,
              },
              {
                title: 'Custom Branded QR Codes',
                desc: 'Pick your own foreground and background colors and download in high-res PNG or SVG.',
                icon: QrCode,
              },
              {
                title: 'Instant Sharing',
                desc: 'Copy links with one click or use native mobile share sheets.',
                icon: Share2,
              },
              {
                title: 'Installable PWA',
                desc: 'Install QRCoder directly from Chrome, Edge, or Safari on desktop and mobile.',
                icon: Sparkles,
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-soft hover:shadow-card transition"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1F4] text-[#FE2C55]">
                  <feat.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#111111]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-600">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-[#FFF1F4]/40 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-[#111111]">
            Frequently Asked Questions
          </h2>
          <Accordion.Root type="single" collapsible className="mt-10 space-y-3">
            {FAQS.map((item, idx) => (
              <Accordion.Item
                key={idx}
                value={`item-${idx}`}
                className="overflow-hidden rounded-2xl border border-neutral-200/70 bg-white shadow-soft"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-[#111111] hover:text-[#FE2C55]">
                    {item.q}
                    <ChevronDown className="h-4 w-4 text-neutral-400 transition-transform duration-200 group-data-[state=open]:rotate-180 group-data-[state=open]:text-[#FE2C55]" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="px-6 pb-5 text-sm leading-relaxed text-neutral-600">
                  {item.a}
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-100 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo className="text-xl" />
          <p className="text-xs text-neutral-500">
            © {new Date().getFullYear()} QRCoder. Turn any file into a QR code.
          </p>
        </div>
      </footer>
    </div>
  );
}

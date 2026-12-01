import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HeartHandshake,
  Mic2,
  SlidersHorizontal,
  Upload,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { FaqAccordion, type FaqItem } from "@/components/faq-accordion";
import { Hero } from "@/components/hero";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Upload Template",
    description:
      "PNG, JPG, or PDF (300 DPI). The first page of a PDF is rasterised cleanly.",
    icon: Upload,
  },
  {
    number: "02",
    title: "Import Recipients",
    description:
      "Drop in a CSV, TXT, or DOCX list. Leading numbers are stripped automatically.",
    icon: Users,
  },
  {
    number: "03",
    title: "Configure Placement",
    description:
      "Position the recipient name, set font size, colour, and full-name vs initial rules.",
    icon: SlidersHorizontal,
  },
  {
    number: "04",
    title: "Preview Live",
    description:
      "Inspect every personalised certificate on screen before generating a single PDF.",
    icon: Eye,
  },
  {
    number: "05",
    title: "Download Batch",
    description:
      "Stream a complete high-resolution ZIP archive directly to disk plus a sample PDF.",
    icon: Download,
  },
] as const;

const FRICTION_POINTS = [
  {
    title: "Manual Assembly",
    description:
      "Editing individual certificates one by one wastes valuable team hours after every event.",
    icon: Clock,
    iconBg: "bg-primary/10 text-primary",
  },
  {
    title: "Fragile Spreadsheets",
    description:
      "Broken lists, inconsistent casing, and numbered rows create formatting errors on static sheets.",
    icon: FileSpreadsheet,
    iconBg: "bg-secondary text-secondary-foreground",
  },
  {
    title: "Failed Mail Merges",
    description:
      "Generic office plugins crash on large cohorts or export blurry, low-resolution PDFs.",
    icon: AlertTriangle,
    iconBg: "bg-destructive/10 text-destructive",
  },
  {
    title: "Lost Institutional Memory",
    description:
      "No central trace or clean batch record for previously issued attendee credentials.",
    icon: Archive,
    iconBg: "bg-muted text-muted-foreground",
  },
] as const;

const AUDIENCES = [
  {
    title: "Training Academies & Bootcamps",
    description: "Developer cohorts and professional certifications.",
    image: "/images/audiences/training-academies.jpg",
    alt: "Bootcamp students and an instructor collaborating with laptops in a sunlit classroom",
    icon: GraduationCap,
  },
  {
    title: "Corporate Workshops & Seminars",
    description: "Executive education and internal training programs.",
    image: "/images/audiences/corporate-workshops.jpg",
    alt: "Professionals discussing around a modern conference table in a bright workshop room",
    icon: Building2,
  },
  {
    title: "Conferences & Summits",
    description: "Multi-track conferences and attendee credentialing.",
    image: "/images/audiences/conferences-summits.jpg",
    alt: "Conference attendees seated in a modern auditorium facing an illuminated stage",
    icon: Mic2,
  },
  {
    title: "NGOs & Community Programs",
    description: "Civic empowerment and skill-building workshops.",
    image: "/images/audiences/ngos-foundations.jpg",
    alt: "Community organizers collaborating around a wooden table at a civic workshop",
    icon: HeartHandshake,
  },
] as const;

const ROADMAP_PHASES = [
  {
    phase: "Phase 0",
    status: "Active",
    title: "Bulk Certificate Engine (Now)",
    description:
      "Upload templates, parse recipient rosters, position fields live, and stream ZIP exports.",
    active: true,
  },
  {
    phase: "Phase 1",
    status: "Planned",
    title: "Event Core & Registration",
    description:
      "Public event pages, attendee registration forms, roster ingestion, and analytics.",
    active: false,
  },
  {
    phase: "Phase 2",
    status: "Planned",
    title: "Event-Day Operations",
    description:
      "Mobile QR check-in, ticket validation, and live operational attendance dashboards.",
    active: false,
  },
  {
    phase: "Phase 3",
    status: "Planned",
    title: "Verifiable Credentials",
    description:
      "Digital verification links, secure credential hosting, and permanent attendee records.",
    active: false,
  },
] as const;

const PRICING = [
  {
    name: "Free Pilot",
    price: "0 FCFA",
    period: "/ Free",
    description: "One trial batch, up to 3 certificates.",
    features: [
      "1 trial batch included",
      "Up to 3 certificates",
      "PDF and streaming ZIP export",
      "No credit card required",
    ],
    ctaLabel: "Start Free",
    ctaHref: "/generate",
    highlighted: false,
  },
  {
    name: "Monthly Plan",
    price: "15,000 FCFA",
    period: "/ month",
    description: "For organisers running regular cohorts and events.",
    features: [
      "Full certificate engine",
      "Up to 1,000 certificates / mo",
      "Reusable template library",
      "MTN MoMo, Orange Money & Card",
      "Cancel anytime",
    ],
    ctaLabel: "Choose Monthly",
    ctaHref: "/sign-up?plan=monthly",
    highlighted: false,
  },
  {
    name: "Yearly Plan",
    price: "150,000 FCFA",
    period: "/ year",
    description: "Save two months with annual event billing.",
    features: [
      "Everything in Monthly",
      "Up to 15,000 certificates / yr",
      "Two months free included",
      "Priority background processing",
      "Dedicated team workspace",
    ],
    ctaLabel: "Choose Yearly",
    ctaHref: "/sign-up?plan=yearly",
    highlighted: true,
  },
] as const;

const FAQS: readonly FaqItem[] = [
  {
    question: "What is Veni?",
    answer:
      "Veni is a bulk certificate generator and emerging event operations platform built for training academies, bootcamps, NGOs, and conference teams. Upload a template and a list of names, position the recipient field visually, and download hundreds of high-resolution PDFs in a single ZIP.",
  },
  {
    question: "How does batch generation work?",
    answer:
      "Upload your certificate template (PNG, JPG, or PDF), upload your recipient list (CSV, TXT, or DOCX), position and style the name on the live canvas, then generate one crisp PDF per recipient and stream the full batch straight to disk as a ZIP archive.",
  },
  {
    question: "Can I preview before I generate?",
    answer:
      "Yes. The live WYSIWYG preview updates immediately as you adjust vertical placement, font family, size, colour, and full-name versus initial formatting, so you can verify every detail before exporting.",
  },
  {
    question: "Does Veni support local payment methods (FCFA / Mobile Money)?",
    answer:
      "Yes. Paid plans support local payments in FCFA via MTN Mobile Money (MoMo) and Orange Money through Fapshi, alongside standard credit and debit cards.",
  },
  {
    question: "Is Veni an event platform or a certificate tool?",
    answer:
      "Bulk certificate automation is our live, production-ready wedge today. We are expanding modularly into event registration, QR check-in, and verifiable credentials so your entire event record lives in one place.",
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />

      {/* How It Works */}
      <section
        id="how-it-works"
        className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              How It Works
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              From template to batch in five steps
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              A connected workflow that turns a single certificate design and
              attendee roster into print-ready PDFs in minutes.
            </p>
          </div>

          <div className="relative mt-14">
            {/* Horizontal connecting line on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-11 right-16 left-16 hidden h-px bg-border lg:block"
            />

            <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.number}
                    className="relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="relative z-10 flex size-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-base font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* The Solution Split */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                The Solution
              </p>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Enter Veni: One Workspace, Zero Manual Friction
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Replace fragile mail merges and repetitive manual edits with a
                purpose-built certificate workspace. Upload once, verify live,
                and export crisp batches without browser freezes.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-foreground">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>300 DPI print-ready template rasterisation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>Automatic numbering removal and title casing</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>Direct streaming ZIP export straight to disk</span>
                </li>
              </ul>

              <Button
                className="mt-7 h-10 rounded-lg px-5 text-sm font-medium tracking-normal normal-case text-white"
                nativeButton={false}
                render={<Link href="/generate" />}
              >
                Open Certificate Generator
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="lg:col-span-7">
              <div className="space-y-4 rounded-xl border border-border bg-muted/40 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileText className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-mono text-xs font-semibold text-foreground">
                        devcon_template_landscape.pdf
                      </p>
                      <p className="text-xs text-muted-foreground">
                        300 DPI &middot; Aspect-matched A4 Landscape
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    Validated
                  </span>
                </div>

                <div className="grid gap-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <div className="rounded-md border border-border bg-muted/40 px-3 py-2">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Roster Column
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-foreground">
                      &ldquo;Full Name&rdquo;
                    </p>
                  </div>
                  <div className="hidden justify-center text-muted-foreground sm:flex">
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </div>
                  <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2">
                    <p className="text-[11px] font-medium text-primary">
                      Certificate Field
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-foreground">
                      [Participant Name]
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-foreground">
                      Exporting 248 high-res certificates...
                    </span>
                    <span className="font-mono font-semibold text-primary">
                      87%
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[87%] rounded-full bg-primary" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Streaming ZIP directly to disk</span>
                    <span>216 / 248 PDFs ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Operational Friction */}
      <section className="border-y border-border/70 bg-muted/45 px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              The Operational Friction
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Why event operations feel so fragmented
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Event teams lose days juggling disconnected tools between
              attendance lists and credential issuance.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FRICTION_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs"
                >
                  <div
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl",
                      item.iconBg,
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-heading text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Capabilities */}
      <section id="why-veni" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Product Capabilities
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Engineered for event operations
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Clean, high-fidelity output built for high-volume events, from
              first template upload to final ZIP export.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* 1. Template Management */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="border-b border-border bg-muted/35 p-5">
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center gap-2.5">
                    <FileText
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono text-xs font-semibold text-foreground">
                      devcon_template.pdf
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    300 DPI &middot; 19.8 MB &middot; Landscape
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] font-medium text-foreground">
                      PDF
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] font-medium text-foreground">
                      PNG
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] font-medium text-foreground">
                      JPG
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Template management
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Upload PNG, JPG, or PDF certificates. The first page is
                  rasterised at a capped print-ready resolution.
                </p>
              </div>
            </div>

            {/* 2. Recipient Parsing */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="border-b border-border bg-muted/35 p-5">
                <div className="rounded-xl border border-border bg-background p-3">
                  <div className="divide-y divide-border text-xs">
                    {[
                      { name: "Amadou Diallo", status: "Active" },
                      { name: "Fiona Ngassa", status: "Active" },
                      { name: "Taku Boris", status: "Active" },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="flex items-center justify-between py-1.5"
                      >
                        <span className="font-medium text-foreground">
                          {row.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                          <Check className="size-3" aria-hidden="true" />
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    248 records imported &middot; Numbering stripped
                  </p>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Recipient parsing
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  CSV, TXT, and DOCX lists are parsed directly in your browser
                  with automatic title casing and number cleanup.
                </p>
              </div>
            </div>

            {/* 3. Smart Typography */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="border-b border-border bg-muted/35 p-5">
                <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-background p-4">
                  <span className="rounded-sm border border-primary/50 bg-primary/10 px-3 py-1 font-heading text-sm font-bold text-foreground">
                    [Participant Name]
                  </span>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
                    <span className="rounded border border-border px-2 py-0.5 font-medium text-foreground">
                      Outfit
                    </span>
                    <span className="rounded border border-border px-2 py-0.5 font-mono text-foreground">
                      36px
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 font-mono text-foreground">
                      <span className="size-2.5 rounded-xs bg-foreground" />
                      #1E293B
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Smart typography
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Position the name by percentage, pick font size and colour,
                  and control how many names display in full versus initials.
                </p>
              </div>
            </div>

            {/* 4. Live WYSIWYG Preview */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="border-b border-border bg-muted/35 p-5">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
                  <div className="flex-1 rounded-md border border-amber-300/60 bg-[#fdfbf6] p-3 text-center text-slate-900 dark:border-amber-500/30 dark:bg-[#19221e] dark:text-slate-100">
                    <p className="text-[9px] font-semibold tracking-widest uppercase">
                      Certificate
                    </p>
                    <p className="mt-1.5 rounded-xs border border-primary bg-primary/10 px-1.5 py-0.5 text-xs font-bold">
                      Fiona Ngassa
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-mono text-xs font-bold text-primary">
                      62%
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      From top
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Live preview
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Every certificate updates live in the preview canvas as you
                  tweak placement, font, and colour before export.
                </p>
              </div>
            </div>

            {/* 5. Batch ZIP Export */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="border-b border-border bg-muted/35 p-5">
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      Exporting 248 PDFs
                    </span>
                    <span className="font-mono text-primary">87%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[87%] rounded-full bg-primary" />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Streaming direct to disk</span>
                    <span className="rounded bg-primary/10 px-2 py-0.5 font-medium text-primary">
                      ZIP Ready
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Batch ZIP export
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Generate one high-resolution PDF per recipient and stream the
                  entire batch straight to disk as a ZIP.
                </p>
              </div>
            </div>

            {/* 6. Generation History */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <div className="border-b border-border bg-muted/35 p-5">
                <div className="space-y-2 rounded-xl border border-border bg-background p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">
                      DevCon Cohort 2026
                    </span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Complete
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>248 certificates</span>
                    <span className="font-mono">42.1 MB</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                    <span className="font-medium text-foreground">
                      AI Workshop Batch
                    </span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Complete
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Generation history
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Keep clean batch records with recipient counts, timestamps,
                  and quick re-downloads for your organisation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who Veni Is For */}
      <section
        id="who-its-for"
        className="border-y border-border/70 bg-muted/45 px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Who Veni Is For
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Built for teams issuing at scale
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Purpose-built for educators, event operators, and community leads
              who care about precision and speed.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((audience) => {
              const Icon = audience.icon;
              return (
                <div
                  key={audience.title}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    <Image
                      src={audience.image}
                      alt={audience.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-heading text-sm font-semibold leading-snug text-foreground">
                          {audience.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {audience.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Broader Vision */}
      <section id="vision" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Our Broader Vision
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              The road ahead: the connected event lifecycle
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              An honest blueprint from today&apos;s bulk certificate engine to a
              unified event operations record.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ROADMAP_PHASES.map((item) => (
              <div
                key={item.phase}
                className={cn(
                  "flex flex-col rounded-2xl border p-6 shadow-xs",
                  item.active
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-mono text-xs font-semibold",
                      item.active ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {item.phase}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      item.active
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        item.active ? "bg-primary" : "bg-muted-foreground/60",
                      )}
                    />
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-border bg-muted/40 px-6 py-4 text-center text-sm font-medium text-foreground">
            We start where the pain is real—certificates—then build the full
            event record.
          </div>
        </div>
      </section>

      {/* Transparent Pricing */}
      <section
        id="pricing"
        className="border-y border-border/70 bg-muted/45 px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Pricing
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Start free with our pilot batch, then scale with local FCFA
              pricing and Mobile Money support.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3 lg:gap-8">
            {PRICING.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "relative flex h-full min-w-0 flex-col justify-between rounded-2xl border bg-card p-6 shadow-xs sm:p-7",
                  plan.highlighted
                    ? "border-primary ring-1 ring-primary shadow-md"
                    : "border-border",
                )}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3.5 right-6 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-sm">
                    Popular
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold text-foreground">
                    {plan.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                    <span className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                      {plan.price}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {plan.period}
                    </span>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-primary"
                        />
                        <span className="min-w-0 break-words">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <Button
                    className={cn(
                      "h-10 w-full rounded-lg px-4 text-sm font-medium tracking-normal normal-case whitespace-normal text-center",
                      plan.highlighted && "text-white",
                    )}
                    variant={plan.highlighted ? "default" : "outline"}
                    nativeButton={false}
                    render={<Link href={plan.ctaHref} />}
                  >
                    {plan.ctaLabel}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Supports MTN Mobile Money, Orange Money, and bank cards via Fapshi
            &middot; No hidden fees.
          </p>
        </div>
      </section>

      {/* FAQ & Final CTA */}
      <section id="faq" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Everything you need to know about Veni, batch export, and pricing.
            </p>
          </div>

          <div className="mt-10">
            <FaqAccordion items={FAQS} />
          </div>

          <div className="relative mt-16 overflow-hidden rounded-2xl border border-primary/25 bg-foreground px-6 py-12 text-center text-background shadow-lg dark:bg-card dark:text-foreground sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_50%_0%,color-mix(in_oklch,var(--primary)_22%,transparent),transparent)]"
            />
            <div className="relative mx-auto max-w-xl">
              <h3 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Spend less time managing certificates.
              </h3>
              <p className="mt-2 font-heading text-xl font-semibold text-background/85 dark:text-foreground/85 sm:text-2xl">
                Focus more on your events.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-background/70 dark:text-muted-foreground">
                Start with our Free Pilot batch in seconds—no credit card or
                complex setup required.
              </p>
              <Button
                size="lg"
                className="mt-7 h-11 rounded-lg px-7 text-sm font-medium tracking-normal normal-case text-white shadow-sm"
                nativeButton={false}
                render={<Link href="/generate" />}
              >
                Get Started Free
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

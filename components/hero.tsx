import {
  AlignCenter,
  Award,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const PREVIEW_STEPS = [
  {
    label: "Template Loaded",
    detail: "devcon_template.pdf · 300 DPI",
    done: true,
  },
  { label: "Recipients Imported", detail: "248 names verified", done: true },
  { label: "Field Placement", detail: "Centred · Y 54%", active: true },
  { label: "Live Preview", detail: "1 of 248 shown", done: false },
  { label: "Streaming ZIP", detail: "Ready to export", done: false },
] as const;

const PREVIEW_RECIPIENTS = [
  { name: "Amadou Diallo", email: "amadou@techafrica.org" },
  { name: "Fiona Ngassa", email: "fiona.ngassa@gmail.com" },
  { name: "Taku Boris", email: "taku.boris@outlook.com" },
  { name: "Amina Oumarou", email: "amina.o@techafrica.org" },
] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
      />

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-primary uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Now Live — The Batch Certificate Engine for Event Organisers
          </div>

          <h1 className="mt-6 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
            Make every event easier to manage.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Veni simplifies high-volume certificate generation today, laying the
            foundation for unified event planning, registration, and attendee
            operations.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-11 w-full rounded-lg px-6 text-sm font-medium tracking-normal normal-case text-white shadow-sm sm:w-auto"
              nativeButton={false}
              render={<Link href="/generate" />}
            >
              Get Started Free (No Card Required)
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-11 w-full rounded-lg px-6 text-sm font-medium tracking-normal normal-case sm:w-auto"
              nativeButton={false}
              render={<Link href="/#how-it-works" />}
            >
              See How It Works
            </Button>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Trusted by training academies, tech bootcamps, and event teams
            &middot; Free Pilot includes 1 batch up to 3 certificates
          </p>
        </div>

        {/* Workspace showcase */}
        <div className="mx-auto mt-12 max-w-5xl sm:mt-14">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl ring-1 ring-foreground/5">
            {/* Browser / Workspace Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-foreground px-4 py-2.5 text-background dark:bg-muted dark:text-foreground">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-background/25 dark:bg-foreground/25" />
                  <span className="size-2.5 rounded-full bg-background/25 dark:bg-foreground/25" />
                  <span className="size-2.5 rounded-full bg-background/25 dark:bg-foreground/25" />
                </div>
                <span className="ml-2 font-mono text-[11px] text-background/75 dark:text-muted-foreground">
                  DevCon Africa 2026 &middot; Certificate Engine
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  248 Verified
                </span>
                <span className="hidden rounded-md bg-background/10 px-2 py-0.5 text-[11px] text-background/80 dark:bg-background/60 dark:text-muted-foreground sm:inline-block">
                  Tech Africa Academy
                </span>
              </div>
            </div>

            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1 font-medium text-foreground">
                  Outfit
                </span>
                <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1 font-mono text-foreground">
                  36px
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2.5 py-1 font-mono text-foreground">
                  <span className="size-3 rounded-xs bg-foreground" />
                  #1E293B
                </span>
                <span className="hidden items-center gap-1 rounded-md border border-border bg-muted/50 px-2 py-1 text-muted-foreground sm:inline-flex">
                  <AlignCenter className="size-3.5" aria-hidden="true" />
                  Centred
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="hidden sm:inline">Vertical offset:</span>
                <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono font-medium text-primary">
                  Y: 54%
                </span>
              </div>
            </div>

            {/* Workspace 3-pane body */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left step rail */}
              <div className="hidden flex-col gap-2 border-r border-border bg-muted/30 p-4 lg:col-span-3 lg:flex">
                <p className="mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Workflow
                </p>
                {PREVIEW_STEPS.map((step, index) => (
                  <div
                    key={step.label}
                    className={
                      step.active
                        ? "flex items-start gap-2.5 rounded-lg border border-primary/40 bg-primary/10 p-2.5"
                        : "flex items-start gap-2.5 rounded-lg border border-transparent p-2.5"
                    }
                  >
                    <span
                      className={
                        step.done
                          ? "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-white"
                          : step.active
                            ? "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-primary bg-background text-[11px] font-bold text-primary"
                            : "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background text-[11px] font-medium text-muted-foreground"
                      }
                    >
                      {step.done ? (
                        <Check className="size-3" aria-hidden="true" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {step.label}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Center Certificate Canvas */}
              <div className="flex items-center justify-center bg-muted/40 p-5 sm:p-8 md:col-span-7 lg:col-span-5">
                <div className="w-full max-w-md rounded-lg border border-amber-300/60 bg-[#fdfbf6] p-3 text-slate-900 shadow-md dark:border-amber-500/30 dark:bg-[#19221e] dark:text-slate-100">
                  <div className="border border-amber-400/50 px-5 py-6 text-center dark:border-amber-500/25 sm:px-7 sm:py-7">
                    <div className="mx-auto flex size-8 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Award className="size-4" aria-hidden="true" />
                    </div>
                    <p className="mt-2.5 font-serif text-base font-bold tracking-[0.2em] uppercase sm:text-lg">
                      Certificate
                    </p>
                    <p className="text-[10px] font-semibold tracking-[0.25em] text-slate-500 uppercase dark:text-slate-400">
                      Of Participation
                    </p>
                    <p className="mt-4 text-[11px] text-slate-600 dark:text-slate-300">
                      This is proudly presented to
                    </p>

                    {/* Active dynamic placement box */}
                    <div className="relative mx-auto mt-2.5 inline-block rounded-sm border-2 border-primary bg-primary/10 px-4 py-1.5">
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -left-1 size-2 rounded-xs bg-primary"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 size-2 rounded-xs bg-primary"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 -left-1 size-2 rounded-xs bg-primary"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 -bottom-1 size-2 rounded-xs bg-primary"
                      />
                      <span className="font-heading text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                        [Participant Name]
                      </span>
                    </div>

                    <p className="mx-auto mt-3 max-w-xs text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      For successfully completing the DevCon Africa 2026
                      Intensive Workshop on Event Operations.
                    </p>

                    <div className="mt-6 flex items-end justify-between gap-4 border-t border-amber-400/30 pt-3 text-[10px] text-slate-500 dark:border-amber-500/20 dark:text-slate-400">
                      <div className="text-left">
                        <div className="font-serif italic text-slate-800 dark:text-slate-200">
                          Dr. M. Sylla
                        </div>
                        <div>Director of Operations</div>
                      </div>
                      <div className="flex size-7 items-center justify-center rounded-full border border-amber-500/50 bg-amber-400/20 text-amber-700 dark:text-amber-300">
                        <Sparkles className="size-3.5" aria-hidden="true" />
                      </div>
                      <div className="text-right">
                        <div className="font-serif italic text-slate-800 dark:text-slate-200">
                          A. Diallo
                        </div>
                        <div>Program Chair</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Recipients Panel */}
              <div className="flex flex-col justify-between gap-4 border-t border-border bg-card p-4 md:col-span-5 md:border-t-0 md:border-l lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <Users
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      Recipients (248)
                    </div>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      attendees.csv
                    </span>
                  </div>

                  <div className="mt-3 divide-y divide-border rounded-lg border border-border">
                    {PREVIEW_RECIPIENTS.map((person) => (
                      <div
                        key={person.email}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {person.name}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {person.email}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          Verified
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-border pt-3">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="size-3" aria-hidden="true" />
                      300 DPI PDFs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <SlidersHorizontal
                        className="size-3"
                        aria-hidden="true"
                      />
                      Title-cased
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3" aria-hidden="true" />
                      Live preview
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="h-9 w-full rounded-lg text-xs font-medium tracking-normal normal-case text-white"
                    nativeButton={false}
                    render={<Link href="/generate" />}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    Generate 248 Certificates
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

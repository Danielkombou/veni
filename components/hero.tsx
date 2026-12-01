import Link from "next/link";

import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="px-4 py-20 sm:py-28 lg:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Live now — the batch certificate engine for event organisers
          </div>

          <h1 className="mt-6 mb-4 max-w-2xl mx-auto font-heading text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl">
            Make every event easier to manage.
          </h1>

          <p className="mt-4 mb-10 max-w-2xl mx-auto text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Veni simplifies high-volume certificate generation for training,
            workshops, conferences and bootcamps. Upload your template, upload
            your names, and download hundreds of personalised certificates as a
            ZIP — everything runs in your browser.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" asChild render={<Link href="/generate" />}>
              Get started for free
            </Button>
            <Button variant="outline" size="lg" asChild render={<Link href="/#how-it-works" />}>
              See how it works
            </Button>
          </div>
        </div>

        <div className="mt-16 relative mx-auto max-w-[800px]">
          <div className="absolute inset-0 bg-primary/5 rounded-2xl blur-[40px]" />
          <div className="relative rounded-xl border border-border bg-background p-6 shadow-lg sm:p-10">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                <svg
                  aria-hidden="true"
                  className="size-5 text-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <span className="text-sm font-semibold text-foreground">Certificate Generator</span>
              <div className="ml-auto text-xs text-muted-foreground">Preview · v2.1</div>
            </div>

            <div className="grid grid-cols-3 gap-1">
              <div className="bg-muted p-2 rounded-lg text-[10px]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-2 w-6 rounded-full bg-border" />
                  <div className="h-2 w-3 rounded-full bg-border" />
                </div>
                <div className="h-12 rounded bg-border" />
                <div className="mt-2 h-4 w-1/2 rounded bg-border" />
                <div className="mt-2 h-4 w-3/4 rounded bg-border" />
                <div className="mt-2 h-4 w-full rounded bg-border" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="h-10 rounded-lg border border-border p-2" />
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-border" />
                  <div className="flex-1">
                    <div className="h-3 w-3/4 rounded bg-border" />
                    <div className="mt-1 h-3 w-full rounded bg-border" />
                  </div>
                </div>
                <div className="mt-2 h-24 rounded-lg border border-border" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="h-8 rounded-lg border border-border" />
                <div className="flex items-center gap-2 mt-2">
                  <div className="h-5 w-5 rounded-full bg-border" />
                  <div className="flex-1">
                    <div className="h-3 w-full rounded bg-border" />
                    <div className="mt-1 h-3 w-3/4 rounded bg-border" />
                  </div>
                </div>
                <div className="mt-2 h-20 rounded-lg border border-border" />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="text-xs font-medium text-muted-foreground">
                12 certificates ready
              </div>
              <Button size="sm" variant="outline">
                Download ZIP
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

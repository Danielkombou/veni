import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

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
          <Image
            src="/assets/Gemini_Generated_Image_pechedpechedpech.jpeg"
            alt="Veni certificate generation workspace showing template, placement controls, and recipients panel"
            width={1200}
            height={800}
            className="rounded-2xl border border-border bg-card shadow-xl ring-1 ring-foreground/5 block mx-auto"
            priority
          />
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";

import { Press } from "@/components/motion/press";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background px-4 py-20 sm:px-6 lg:px-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
      />

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal immediate>
            <h1 className="font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Make every event easier to manage.
            </h1>
          </Reveal>

          <Reveal immediate delay={0.08}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground lg:text-xl">
              Veni simplifies high-volume certificate generation today, laying
              the foundation for unified event planning, registration, and
              attendee operations.
            </p>
          </Reveal>

          <Reveal
            immediate
            delay={0.16}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Press>
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/generate" />}
              >
                Get Started Free (No Card Required)
              </Button>
            </Press>
            <Press>
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link href="/#how-it-works" />}
              >
                See How It Works
              </Button>
            </Press>
          </Reveal>
        </div>

        {/* Workspace showcase */}
        <div className="mx-auto mt-12 max-w-5xl sm:mt-14">
          <Image
            src="/assets/Gemini_Generated_Image_pechedpechedpech.jpeg"
            alt="Veni certificate generation workspace showing template, placement controls, and recipients panel"
            width={1200}
            height={800}
            className="mx-auto block rounded-lg border border-border bg-card shadow-xl ring-1 ring-foreground/5"
            priority
          />
        </div>
      </div>
    </section>
  );
}

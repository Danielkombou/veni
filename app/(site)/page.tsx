import { Hero } from "@/components/hero";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";

const STEPS = [
  {
    number: "01",
    title: "Upload your template",
    description:
      "Pick a PNG, JPG or PDF certificate template. The first page of a PDF is used automatically.",
  },
  {
    number: "02",
    title: "Upload your names",
    description:
      "Drop in a CSV, TXT or DOCX list. Leading numbers are stripped and one name per line is parsed.",
  },
  {
    number: "03",
    title: "Position and style",
    description:
    "Drag the name into place, set font size, colour and how many names appear in full versus initials.",
  },
  {
    number: "04",
    title: "Preview and generate",
    description:
      "See every certificate live on screen, then generate one PDF per recipient at the right page size.",
  },
  {
    number: "05",
    title: "Download the batch",
    description:
      "Download the whole batch as a ZIP, streaming straight to disk, plus a single PDF alongside it.",
  },
] as const;

const CAPABILITIES = [
  {
    title: "Template management",
    description:
      "Upload and store reusable certificate templates. PNG, JPG and PDF (first page) are supported, rasterised at a capped resolution.",
  },
  {
    title: "Recipient parsing",
    description:
      "CSV, TXT and DOCX name lists are read in-browser. Leading numbering such as `1. Name` is stripped automatically.",
  },
  {
    title: "Smart typography",
    description:
      "Position the name by percentage, choose font size and colour, and control how many names show in full versus initials.",
  },
  {
    title: "Live preview",
    description:
      "Every certificate mirrors in the preview as you adjust position, font and colour before you generate.",
  },
  {
    title: "Batch ZIP export",
    description:
      "Generate one PDF per recipient and download the whole batch as a ZIP, streaming straight to disk.",
  },
  {
    title: "Generation history",
    description:
      "Track past batches with recipient count, generated date and download action from your dashboard.",
  },
] as const;

const PRICING = [
  {
    name: "Free Pilot",
    price: "$0",
    period: "/mo",
    description: "One trial batch, up to 3 certificates.",
    features: [
      "One trial batch",
      "Up to 3 certificates",
      "PDF and ZIP export",
      "Browser-based generation",
    ],
    highlighted: false,
  },
  {
    name: "Monthly",
    price: "$29",
    period: "/mo",
    description: "For organisers running regular events.",
    features: [
      "Unlimited batches",
      "Unlimited certificates",
      "Template library",
      "Generation history",
      "Email delivery",
    ],
    highlighted: true,
  },
  {
    name: "Yearly",
    price: "$290",
    period: "/yr",
    description: "Best value for high-volume organisers.",
    features: [
      "Everything in Monthly",
      "Two months free",
      "Priority support",
      "Custom domain",
    ],
    highlighted: false,
  },
] as const;

const FAQS = [
  {
    question: "What is Veni?",
    answer:
      "Veni is a bulk certificate generator for event organisers, trainers and bootcamp runners. Upload a template and a list of names, then generate hundreds of personalised certificates as PDFs.",
  },
  {
    question: "How does batch generation work?",
    answer:
      "Upload your certificate template, upload your names file (CSV, TXT or DOCX), position the name on the page, then generate one PDF per recipient and download the whole batch as a ZIP.",
  },
  {
    question: "Can I preview before I generate?",
    answer:
      "Yes. The live preview mirrors every certificate as you adjust position, font size, colour and name formatting, so you know exactly what you will get.",
  },
  {
    question: "Which file types are accepted?",
    answer:
      "Templates: PNG, JPG and PDF (first page). Names: CSV, TXT and DOCX (one name per line).",
  },
  {
    question: "Does anything leave my browser?",
    answer:
      "No. Everything runs in your browser, so your template and names never reach a server.",
  },
] as const;

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />

      <section id="how-it-works" className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-16">
            <h2 className="mb-4 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              From template to batch in five steps
            </h2>
            <p className="text-lg text-muted-foreground">
              A sleek connected workflow lets you write souvenir certificates
              quickly and send them to your clients.
            </p>
          </div>

          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li key={step.number} className="flex flex-col gap-4">
                <span className="rounded-md border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs font-bold text-primary">
                  {step.number}
                </span>
                <h3 className="font-heading text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="why-veni" className="px-4 pb-24 bg-muted sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="mb-4 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              Engineered for event operations
            </h2>
            <p className="text-lg text-muted-foreground">
              Clean, high-fidelity output that supports high-volume
              event-based operations, from first design to final export.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => (
              <Card key={cap.title} className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{cap.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {cap.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="mb-4 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="text-lg text-muted-foreground">
              Start free and grow with your events. No hidden fees.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3 max-w-5xl mx-auto">
            {PRICING.map((plan) => (
              <Card
                key={plan.name}
                className={cn(
                  "relative flex flex-col",
                  plan.highlighted
                    ? "border-primary ring-1 ring-primary"
                    : "border-border",
                )}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full border border-primary bg-background text-xs font-bold text-primary">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                    </span>
                    Most popular
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg font-medium">{plan.name}</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {plan.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-baseline gap-1">
                  <span className="font-heading text-3xl font-bold tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </CardContent>
                <CardFooter>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <svg
                          aria-hidden="true"
                          className="shrink-0 size-5 text-primary"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    key={plan.name + "-btn"}
                    asChild
                    className="w-full mt-4"
                    variant={plan.highlighted ? "default" : "outline"}
                    render={<Link href="/generate" />}
                  >
                    Get started
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="px-4 pb-24 bg-muted sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="mb-4 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
              FAQ &amp; final CTA
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.question}>
                <button
                  className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-left text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground focus:outline-none transition-colors"
                  aria-expanded={false}
                >
                  {faq.question}
                </button>
                <p className="mt-3 px-4 text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-16 rounded-xl border border-primary/20 bg-primary/5 p-8 text-center sm:p-12">
            <h3 className="mb-3 font-heading text-2xl font-medium tracking-tight sm:text-3xl">
              Spend less time managing certificates.
            </h3>
            <p className="mb-6 text-lg text-muted-foreground sm:text-xl">
              Focus more on your events.
            </p>
            <Button size="lg" asChild render={<Link href="/generate" />}>
              Get started free
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

"use client";

import { m } from "motion/react";
import Link from "next/link";
import { STEP_MOTION } from "@/components/motion/step-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCertificateName } from "@/lib/nameFormat";
import { FREE_PILOT_CERTIFICATE_LIMIT } from "@/lib/plans";
import { formatFcfa, getDisplayPriceXaf } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface StepPreviewProps {
  step: number;
  templateDataUrl: string;
  templateDims: { width: number; height: number } | null;
  recipients: { name: string; [key: string]: string }[];
  nameColumn: string;
  textPositions: { name: { x: number; y: number; fontSize: number } };
  nameFormatOpts: { fullNamesCount: number; abbreviationsCount: number };
  nameColor: string;
  fontFamily: "times" | "helvetica" | "courier";
  setFontFamily: (font: "times" | "helvetica" | "courier") => void;
  isGenerating: boolean;
  generationProgress: number;
  onGenerate: () => void;
  onCancel?: () => void;
  isFreeTier?: boolean;
  freeTierLimit?: number;
  /**
   * Set when the run spends a pay-as-you-go event credit: the most certificates
   * one event may hold. Not used on the free tier.
   */
  eventCreditLimit?: number;
  /** Unspent event credits, shown next to the event notice. */
  eventCredits?: number;
}

const FONT_OPTIONS = [
  { value: "times" as const, label: "Times (Serif)" },
  { value: "helvetica" as const, label: "Helvetica (Sans)" },
  { value: "courier" as const, label: "Courier (Mono)" },
] as const;

const FONT_STACKS: Record<"times" | "helvetica" | "courier", string> = {
  times: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
  helvetica: "ui-sans-serif, system-ui, sans-serif",
  courier: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

export function StepPreview({
  step,
  templateDataUrl,
  templateDims,
  recipients,
  nameColumn,
  textPositions,
  nameFormatOpts,
  nameColor,
  fontFamily,
  setFontFamily,
  isGenerating,
  generationProgress,
  onGenerate,
  onCancel,
  isFreeTier = false,
  freeTierLimit = FREE_PILOT_CERTIFICATE_LIMIT,
  eventCreditLimit,
  eventCredits,
}: StepPreviewProps) {
  if (step < 4) return null;

  const aspectRatio = templateDims
    ? templateDims.width / templateDims.height
    : Math.SQRT2;

  const rawSample = recipients[0]
    ? recipients[0][nameColumn] || recipients[0].name || "Daniel Kombou"
    : "Daniel Kombou";

  const previewName = formatCertificateName(rawSample, nameFormatOpts);
  const previewFontSize = Math.max(16, textPositions.name.fontSize * 0.75);

  const serifStack = FONT_STACKS[fontFamily];
  let baselineOffset = previewFontSize * 0.8;
  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) {
    ctx.font = `bold ${previewFontSize}px ${serifStack}`;
    const metrics = ctx.measureText(previewName);
    const ascent = metrics.fontBoundingBoxAscent || previewFontSize * 0.8;
    const descent = metrics.fontBoundingBoxDescent || previewFontSize * 0.2;
    baselineOffset = (previewFontSize + ascent - descent) / 2;
  }

  const isEventRun = !isFreeTier && eventCreditLimit !== undefined;
  const effectiveCount = isFreeTier
    ? Math.min(recipients.length, freeTierLimit)
    : isEventRun
      ? Math.min(recipients.length, eventCreditLimit)
      : recipients.length;
  const isOverFreeLimit = isFreeTier && recipients.length > freeTierLimit;
  const isOverEventLimit = isEventRun && recipients.length > eventCreditLimit;

  const active = step === 4;

  return (
    <m.section
      {...STEP_MOTION}
      className={cn(
        "rounded-lg border p-6 transition-colors lg:p-8",
        active
          ? "border-primary/50 bg-card shadow-xl"
          : "border-border bg-muted",
      )}
    >
      <div className="mb-4 flex items-center gap-3 sm:gap-4">
        <span className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-sm font-bold text-primary">
          Step 4
        </span>
        <h2 className="font-heading text-xl font-semibold">
          Certificate Preview &amp; Generation
        </h2>
      </div>

      {active ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-4 space-y-6">
            <div className="space-y-5">
              <StepPreviewField title="Font family">
                <RadioGroup
                  value={fontFamily}
                  onValueChange={(v) =>
                    v && setFontFamily(v as "times" | "helvetica" | "courier")
                  }
                  className="flex flex-wrap gap-4"
                >
                  {FONT_OPTIONS.map(({ value, label }) => (
                    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI's RadioGroupItem renders the input inside this label
                    <label
                      key={value}
                      className={cn(
                        "inline-flex items-center gap-2 cursor-pointer text-sm rounded border border-transparent p-2 hover:border-border hover:bg-muted",
                        fontFamily === value &&
                          "border-primary/30 bg-primary/10 text-primary font-semibold",
                      )}
                    >
                      <RadioGroupItem value={value} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </RadioGroup>
              </StepPreviewField>
            </div>

            <div className="p-4 rounded-lg border border-border bg-muted">
              <p className="text-xs font-semibold uppercase text-muted-foreground mb-3">
                Ready to generate
              </p>
              <p className="text-sm text-muted-foreground">
                {effectiveCount} certificate
                {effectiveCount === 1 ? "" : "s"}
                will be generated at the page size your template implies.
                {isOverFreeLimit && (
                  <span> (free plan generates up to {freeTierLimit})</span>
                )}
                {isOverEventLimit && (
                  <span> (one event holds up to {eventCreditLimit})</span>
                )}
              </p>
              {isFreeTier && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Free plan: you can generate up to {freeTierLimit} certificate
                  {freeTierLimit === 1 ? "" : "s"} for preview. Downloads unlock
                  with a pay-as-you-go event or a paid plan.{" "}
                  <Link
                    href="/onboarding?plan=pay-as-you-go"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Buy an event for{" "}
                    {formatFcfa(getDisplayPriceXaf("PAY_AS_YOU_GO"))}
                  </Link>
                </p>
              )}
              {isEventRun && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Pay-as-you-go event: one event holds up to {eventCreditLimit}{" "}
                  certificates and uses 1 event credit
                  {eventCredits === undefined
                    ? ""
                    : ` (${eventCredits} available)`}
                  . Starting the batch spends it.
                </p>
              )}
            </div>
          </aside>

          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="relative mx-auto w-full max-w-2xl">
              <div
                className="certificate-mockup relative mx-auto w-full overflow-hidden rounded-lg border border-border bg-card shadow-xl"
                style={{
                  aspectRatio: `${aspectRatio} / 1`,
                  backgroundImage: templateDataUrl
                    ? `url(${templateDataUrl})`
                    : undefined,
                  backgroundSize: "100% 100%",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }}
              >
                {!templateDataUrl && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center border-4 border-dashed border-border/50 bg-muted/40 p-8">
                    <span className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Default Certificate Template
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Upload a custom template in step 1 to use your design
                    </span>
                  </div>
                )}
                <div
                  className="absolute w-full text-center pointer-events-none"
                  style={{
                    left: `${textPositions.name.x}%`,
                    top: `${textPositions.name.y}%`,
                    transform: "translate(-50%, 0)",
                  }}
                >
                  <span
                    className="font-serif font-bold drop-shadow-sm inline-block px-2"
                    style={{
                      fontSize: `${previewFontSize}px`,
                      lineHeight: 1,
                      color: nameColor,
                      fontFamily: FONT_STACKS[fontFamily],
                      transform: `translateY(${-baselineOffset}px)`,
                    }}
                  >
                    {previewName}
                  </span>
                </div>
              </div>

              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {recipients.length} names ready
                </span>
              </div>
            </div>

            {isGenerating && (
              <div className="w-full flex flex-col gap-2">
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <Progress
                    value={generationProgress}
                    className="h-3 rounded-full"
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Generating PDFs… {generationProgress}%</span>
                  {onCancel && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onCancel}
                      className="h-auto px-2 text-xs"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            )}

            <Button
              onClick={onGenerate}
              disabled={isGenerating || recipients.length === 0}
              className="w-full py-4 text-center"
              size="lg"
            >
              {isGenerating
                ? "Generating Certificates…"
                : `Generate ${effectiveCount} Certificate${effectiveCount === 1 ? "" : "s"}`}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-muted-foreground">
          <span className="min-w-0">
            Successfully generated {effectiveCount} certificate
            {effectiveCount === 1 ? "" : "s"}
          </span>
          <Button variant="outline" size="xs" onClick={onCancel ?? (() => {})}>
            Edit
          </Button>
        </div>
      )}
    </m.section>
  );
}

function StepPreviewField({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold uppercase text-muted-foreground">
        {title}
      </Label>
      {children}
    </div>
  );
}

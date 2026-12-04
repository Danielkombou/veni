"use client";

import { m } from "motion/react";
import Link from "next/link";
import { STEP_MOTION } from "@/components/motion/step-motion";
import { Button } from "@/components/ui/button";
import { formatFcfa, getDisplayPriceXaf } from "@/lib/pricing";

interface StepDoneProps {
  step: number;
  recipientCount: number;
  generatedPdfs: { name: string; blob: Blob }[];
  onDownloadZip: () => void;
  onDownloadSingle: () => void;
  onReset: () => void;
  isDownloading?: boolean;
  isFreeTier?: boolean;
}

export function StepDone({
  step,
  recipientCount,
  generatedPdfs,
  onDownloadZip,
  onDownloadSingle,
  onReset,
  isDownloading,
  isFreeTier = false,
}: StepDoneProps) {
  if (step !== 5) return null;

  const firstPdfName = generatedPdfs[0]?.name || "Certificate.pdf";

  return (
    <m.section
      {...STEP_MOTION}
      className="flex flex-col items-center gap-6 rounded-lg border border-primary/50 bg-card p-6 text-center shadow-xl lg:p-8"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h2 className="font-heading text-2xl font-bold">Batch complete</h2>
        <p className="text-muted-foreground">
          {isFreeTier
            ? `${recipientCount} certificate${recipientCount === 1 ? "" : "s"} generated for preview. Downloads unlock with a pay-as-you-go event or a paid plan.`
            : `${recipientCount} certificate${recipientCount === 1 ? "" : "s"} successfully generated and zipped.`}
        </p>
      </div>

      {isFreeTier ? (
        <div className="flex w-full flex-col items-center gap-3">
          <p className="text-sm text-muted-foreground">
            Free plan includes preview only.{" "}
            <Link
              href="/onboarding?plan=pay-as-you-go"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Buy an event for {formatFcfa(getDisplayPriceXaf("PAY_AS_YOU_GO"))}
            </Link>{" "}
            to download your certificates.
          </p>
          <div className="flex w-full flex-col justify-center gap-4 sm:flex-row">
            <Button disabled className="w-full py-4 px-6 sm:flex-1" size="lg">
              Download ZIP Archive
            </Button>
            <Button
              variant="outline"
              disabled
              className="h-auto w-full whitespace-normal py-4 px-6 text-center sm:flex-1"
              size="lg"
            >
              Download Sample PDF ({firstPdfName})
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Button
            onClick={onDownloadZip}
            disabled={isDownloading}
            className="w-full sm:flex-1 py-4 px-6"
            size="lg"
          >
            {isDownloading ? "Creating ZIP…" : "Download ZIP Archive"}
          </Button>
          <Button
            variant="outline"
            onClick={onDownloadSingle}
            disabled={isDownloading}
            className="h-auto w-full whitespace-normal py-4 px-6 text-center sm:flex-1"
            size="lg"
          >
            Download Sample PDF ({firstPdfName})
          </Button>
        </div>
      )}

      <Button
        variant="ghost"
        onClick={onReset}
        disabled={isDownloading}
        className="text-primary font-semibold hover:underline mt-2"
      >
        Generate Another Batch
      </Button>
    </m.section>
  );
}

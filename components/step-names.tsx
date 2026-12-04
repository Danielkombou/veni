"use client";

import { FileSpreadsheet, Upload } from "lucide-react";
import { m } from "motion/react";
import { useRef, useState } from "react";

import { STEP_MOTION } from "@/components/motion/step-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StepNamesProps {
  step: number;
  spreadsheetFile: File | null;
  recipientCount: number;
  isBusy: boolean;
  onNamesPick: (file: File) => void;
  onNext: () => void;
  onEdit: () => void;
}

export function StepNames({
  step,
  spreadsheetFile,
  recipientCount,
  isBusy,
  onNamesPick,
  onNext,
  onEdit,
}: StepNamesProps) {
  if (step < 2) return null;

  const active = step === 2;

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
          Step 2
        </span>
        <FileSpreadsheet className="size-5 shrink-0 text-primary" aria-hidden />
        <h2 className="font-heading text-xl font-semibold">
          Upload Names File (CSV / TXT)
        </h2>
      </div>

      {active ? (
        <StepNamesBody
          spreadsheetFile={spreadsheetFile}
          recipientCount={recipientCount}
          isBusy={isBusy}
          onNamesPick={onNamesPick}
          onNext={onNext}
        />
      ) : (
        <div className="flex items-center justify-between gap-3 text-sm font-medium text-muted-foreground">
          <span className="flex min-w-0 items-center gap-2">
            <FileSpreadsheet className="size-4 shrink-0" aria-hidden />
            <span className="truncate">
              {spreadsheetFile?.name ?? "names.csv"} ({recipientCount} names)
            </span>
          </span>
          <Button variant="outline" size="xs" onClick={onEdit}>
            Change
          </Button>
        </div>
      )}
    </m.section>
  );
}

function StepNamesBody({
  spreadsheetFile,
  recipientCount,
  isBusy,
  onNamesPick,
  onNext,
}: Pick<
  StepNamesProps,
  "spreadsheetFile" | "recipientCount" | "isBusy" | "onNamesPick" | "onNext"
>) {
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onNamesPick(file);
  };

  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onNamesPick(file);
  };

  return (
    /* biome-ignore lint/a11y/noStaticElementInteractions: a drop target is not a control and has no role. The control is the file input inside it, which is what keyboard and screen reader users operate. */
    <div
      className="flex flex-col gap-5"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id="spreadsheet-upload"
        accept=".csv,.txt,.docx"
        disabled={isBusy}
        onChange={handleChange}
        className="peer sr-only"
      />

      <label
        htmlFor="spreadsheet-upload"
        aria-disabled={isBusy}
        data-dragging={isDragging ? "true" : undefined}
        className={cn(
          "group w-full cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-all sm:p-12",
          "border-border hover:border-primary hover:bg-primary/5 hover:text-primary",
          "peer-focus-visible:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
          "data-[dragging=true]:border-primary data-[dragging=true]:bg-primary/5",
          isBusy && "pointer-events-none opacity-60",
        )}
      >
        <Upload
          className="mx-auto mb-3 size-10 shrink-0 text-muted-foreground group-hover:text-primary transition-colors"
          aria-hidden
        />
        <p className="mb-1 text-base font-semibold text-foreground">
          <strong>Drop your names list here</strong>
        </p>
        <p className="text-xs text-muted-foreground">
          One name per line &middot; leading numbers stripped automatically
        </p>
        {spreadsheetFile && (
          <span className="mt-4 inline-flex items-center rounded-md border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
            Selected: {spreadsheetFile.name}
          </span>
        )}
      </label>

      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {isBusy ? "Reading names file..." : ""}
      </p>

      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-medium text-muted-foreground">
          {recipientCount} names loaded
        </span>
        <Button onClick={onNext} disabled={isBusy} className="shrink-0">
          Continue to step 3 &rarr;
        </Button>
      </div>
    </div>
  );
}

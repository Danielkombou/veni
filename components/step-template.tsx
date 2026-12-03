"use client";

import { FileText, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TemplateSize {
  width: number;
  height: number;
}

interface StepTemplateProps {
  step: number;
  templateFile: File | null;
  templateDataUrl: string;
  templateDims: TemplateSize | null;
  isBusy: boolean;
  onTemplatePick: (file: File) => void;
  onNext: () => void;
  onEdit: () => void;
}

export function StepTemplate({
  step,
  templateFile,
  templateDataUrl,
  templateDims,
  isBusy,
  onTemplatePick,
  onNext,
  onEdit,
}: StepTemplateProps) {
  if (step < 1) return null;

  const active = step === 1;

  return (
    <section
      className={cn(
        "rounded-xl border p-6 transition-colors lg:p-8",
        active
          ? "border-primary/60 bg-primary/5 shadow-xl ring-1 ring-primary/20"
          : "border-border bg-muted",
      )}
    >
      <div className="mb-6 flex items-center gap-2 sm:gap-3">
        <span className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-sm font-bold text-primary">
          Step 1
        </span>
        <Upload className="size-5 shrink-0 text-primary" aria-hidden />
        <h2 className="font-heading text-xl font-semibold tracking-tight">
          Upload Certificate Template
        </h2>
      </div>

      {active ? (
        <StepTemplateBody
          templateFile={templateFile}
          templateDataUrl={templateDataUrl}
          templateDims={templateDims}
          isBusy={isBusy}
          onTemplatePick={onTemplatePick}
          onNext={onNext}
        />
      ) : (
        <div className="flex items-center justify-between gap-3 text-sm font-medium text-muted-foreground">
          <span className="flex min-w-0 items-center gap-2">
            <FileText className="size-4 shrink-0" aria-hidden />
            <span className="truncate">
              {templateFile?.name ?? "template.png"}
            </span>
          </span>
          <Button variant="outline" size="xs" onClick={onEdit}>
            Change
          </Button>
        </div>
      )}
    </section>
  );
}

function StepTemplateBody({
  templateFile,
  templateDataUrl,
  templateDims,
  isBusy,
  onTemplatePick,
  onNext,
}: Pick<
  StepTemplateProps,
  | "templateFile"
  | "templateDataUrl"
  | "templateDims"
  | "isBusy"
  | "onTemplatePick"
  | "onNext"
>) {
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onTemplatePick(file);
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
    if (file) onTemplatePick(file);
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
        id="template-upload"
        accept=".png,.jpg,.jpeg,.pdf"
        disabled={isBusy}
        onChange={handleChange}
        className="peer sr-only"
      />

      <label
        htmlFor="template-upload"
        aria-disabled={isBusy}
        data-dragging={isDragging ? "true" : undefined}
        className={cn(
          "group w-full cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all sm:p-12",
          "border-border hover:border-primary hover:bg-primary/4 hover:text-primary",
          "peer-focus-visible:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
          "data-[dragging=true]:border-primary data-[dragging=true]:bg-primary/6",
          isBusy && "pointer-events-none opacity-60",
        )}
      >
        <Upload
          className="mx-auto mb-3 size-10 shrink-0 text-muted-foreground group-hover:text-primary transition-colors"
          aria-hidden
        />
        <p className="mb-1 text-base font-semibold text-foreground">
          <strong>Drop your PNG / JPG / PDF template here</strong> or click to
          browse
        </p>
        <p className="text-xs text-muted-foreground">
          PDF first page is used &middot; Nothing leaves your browser
        </p>
        {templateFile && (
          <span className="mt-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
            Selected: {templateFile.name}
          </span>
        )}
      </label>

      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {isBusy ? "Reading template..." : ""}
      </p>

      {templateDataUrl && (
        <div className="w-full max-w-md self-center">
          <div className="relative rounded-lg border border-border bg-background overflow-hidden shadow-sm">
            <img
              src={templateDataUrl}
              alt={`Preview of the template ${templateFile?.name ?? ""}`.trim()}
              width={templateDims?.width}
              height={templateDims?.height}
              className="max-h-64 w-auto max-w-full block object-contain"
            />
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {templateDims
              ? `${templateDims.width} × ${templateDims.height}px`
              : ""}
          </p>
        </div>
      )}

      {templateFile && !isBusy && (
        <Button onClick={onNext} className="self-start">
          Continue to step 2 &rarr;
        </Button>
      )}
    </div>
  );
}

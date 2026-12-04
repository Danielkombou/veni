"use client";

import { m } from "motion/react";
import { useState } from "react";

import { STEP_MOTION } from "@/components/motion/step-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const COLOR_SWATCHES = [
  { label: "Navy", value: "#1f2847" },
  { label: "Veni green", value: "#4faf83" },
  { label: "Black", value: "#08060d" },
  { label: "Crimson", value: "#991b1b" },
  { label: "Blue", value: "#1e3a8a" },
  { label: "Green", value: "#166534" },
  { label: "Amber", value: "#d97706" },
] as const;

interface TextPositions {
  name: { x: number; y: number; fontSize: number };
}

interface NameFormatOptions {
  fullNamesCount: number;
  abbreviationsCount: number;
}

interface StepPositionProps {
  step: number;
  columns: string[];
  nameColumn: string;
  setNameColumn: (col: string) => void;
  textPositions: TextPositions;
  setTextPositions: (pos: TextPositions) => void;
  nameFormatOpts: NameFormatOptions;
  setNameFormatOpts: (opts: NameFormatOptions) => void;
  nameColor: string;
  setNameColor: (color: string) => void;
  onNext: () => void;
  onEdit: () => void;
}

export function StepPosition({
  step,
  columns,
  nameColumn,
  setNameColumn,
  textPositions,
  setTextPositions,
  nameFormatOpts,
  setNameFormatOpts,
  nameColor,
  setNameColor,
  onNext,
  onEdit,
}: StepPositionProps) {
  const [colorInput, setColorInput] = useState(nameColor);

  if (step < 3) return null;

  const active = step === 3;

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
          Step 3
        </span>
        <h2 className="font-heading text-xl font-semibold">
          Map Name Column, Format &amp; Style
        </h2>
      </div>

      {active ? (
        <div className="flex flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <StepPositionField
                title="Name column"
                hint="Which column holds the recipient names"
              >
                <Select
                  value={nameColumn}
                  onValueChange={(v) => v && setNameColumn(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </StepPositionField>

              <StepPositionField
                title="Full names to appear"
                hint="How many names show in full"
              >
                <Select
                  value={nameFormatOpts.fullNamesCount}
                  onValueChange={(value) =>
                    setNameFormatOpts({
                      ...nameFormatOpts,
                      fullNamesCount: Number(value),
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select count" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={1}>1 Full Name</SelectItem>
                    <SelectItem value={2}>2 Full Names</SelectItem>
                    <SelectItem value={3}>3 Full Names</SelectItem>
                    <SelectItem value={999}>All Full Names</SelectItem>
                  </SelectContent>
                </Select>
              </StepPositionField>

              <StepPositionField
                title="Abbreviations / initials"
                hint="Remaining names shown as initials"
              >
                <Select
                  value={nameFormatOpts.abbreviationsCount}
                  onValueChange={(value) =>
                    setNameFormatOpts({
                      ...nameFormatOpts,
                      abbreviationsCount: Number(value),
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select count" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={0}>0 (None)</SelectItem>
                    <SelectItem value={1}>1 Abbreviation</SelectItem>
                    <SelectItem value={2}>2 Abbreviations</SelectItem>
                    <SelectItem value={999}>
                      All Remaining as Abbreviations
                    </SelectItem>
                  </SelectContent>
                </Select>
              </StepPositionField>
            </div>

            <div className="space-y-5">
              <StepPositionField
                title="Name color"
                hint="Colour of the name text"
              >
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative">
                    <input
                      type="color"
                      value={colorInput}
                      onChange={(e) => {
                        const value = e.target.value;
                        setColorInput(value);
                        setNameColor(value);
                      }}
                      className="w-10 h-9 rounded cursor-pointer border border-transparent p-0"
                      title="Choose color"
                      style={{
                        appearance: "none",
                        border: "none",
                        width: "34px",
                        height: "28px",
                      }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0" />
                  </div>
                  <input
                    type="text"
                    value={colorInput}
                    onChange={(e) => {
                      const value = e.target.value;
                      setColorInput(value);
                      setNameColor(value);
                    }}
                    placeholder="#1f2847"
                    className="flex-1 min-w-0 p-2 rounded border border-border bg-background text-sm font-mono text-foreground"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    {COLOR_SWATCHES.map((sw) => (
                      <button
                        key={sw.value}
                        type="button"
                        onClick={() => {
                          setColorInput(sw.value);
                          setNameColor(sw.value);
                        }}
                        className={cn(
                          "w-7 h-7 rounded-full border-2 border-background shadow-sm transition-transform hover:scale-110 focus:outline-none",
                          nameColor === sw.value && "ring-2 ring-ring",
                        )}
                        style={{ backgroundColor: sw.value }}
                        title={sw.label}
                      />
                    ))}
                  </div>
                </div>
              </StepPositionField>

              <StepPositionField
                title="Vertical position"
                hint={`${textPositions.name.y}% from the top`}
              >
                <div className="pt-2">
                  <Slider
                    min={20}
                    max={80}
                    step={1}
                    value={textPositions.name.y}
                    onValueChange={(value) => {
                      const newValue = Array.isArray(value) ? value[0] : value;
                      setTextPositions({
                        name: { ...textPositions.name, y: newValue },
                      });
                    }}
                    className="w-full"
                  />
                </div>
              </StepPositionField>
            </div>
            <Button
              onClick={onNext}
              className="lg:col-span-2 self-start w-full sm:w-auto"
            >
              Continue to preview &rarr;
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-muted-foreground">
          <span className="min-w-0 break-words">
            Name Column: {nameColumn} &middot; Color: {nameColor}
          </span>
          <Button variant="outline" size="xs" onClick={onEdit}>
            Edit
          </Button>
        </div>
      )}
    </m.section>
  );
}

function StepPositionField({
  children,
  title,
  hint,
}: {
  children: React.ReactNode;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted p-4">
      <Label className="text-xs font-semibold uppercase text-muted-foreground">
        {title}
      </Label>
      {children}
      {hint && (
        <span className="text-[10px] text-muted-foreground/70">{hint}</span>
      )}
    </div>
  );
}

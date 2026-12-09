"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FREE_PILOT_CERTIFICATE_LIMIT,
  PAYG_EVENT_CERTIFICATE_LIMIT,
} from "@/lib/plans";
import { formatFcfa, getDisplayPriceXaf } from "@/lib/pricing";

type Plan = "FREE_PILOT" | "PAY_AS_YOU_GO" | "MONTHLY" | "YEARLY";
type OrgSize = "SIZE_1_10" | "SIZE_11_50" | "SIZE_51_200" | "SIZE_200_PLUS";

type OnboardingData = {
  source?: string;
  name?: string;
  role?: string;
  phone?: string;
  orgName?: string;
  orgSlug?: string;
  orgWebsite?: string;
  orgSize?: OrgSize | "";
  organizationId?: string;
  plan?: Plan;
};

const STEPS = ["Source", "Profile", "Organization", "Plan"] as const;

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The landing pricing card links here as /sign-up?plan=pay-as-you-go. */
function wantsPayAsYouGo(): boolean {
  if (typeof window === "undefined") return false;
  return (
    new URLSearchParams(window.location.search).get("plan") === "pay-as-you-go"
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/onboarding/step", { cache: "no-store" });
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/sign-in");
            return;
          }
          throw new Error("Failed to load onboarding");
        }
        const json = (await res.json()) as {
          step?: number;
          completed?: boolean;
          data?: OnboardingData;
          profile?: {
            name?: string | null;
            email?: string | null;
            phone?: string | null;
            source?: string | null;
          };
        };
        if (cancelled) return;
        const payg = wantsPayAsYouGo();
        // Someone who already finished onboarding can still buy an event: they
        // land on the plan step with it selected instead of being sent away.
        // Everyone else is finished here, so send them to the dashboard rather
        // than bouncing them through the completion screen on every visit.
        if (json.completed && !payg) {
          router.push("/dashboard");
          return;
        }
        const resumeStep = json.completed
          ? 4
          : Math.min(Math.max((json.step || 0) + 1, 1), 4);
        setStep(resumeStep);
        setData({
          source: json.data?.source || json.profile?.source || "",
          name: json.data?.name || json.profile?.name || "",
          role: json.data?.role || "",
          phone: json.data?.phone || json.profile?.phone || "",
          orgName: json.data?.orgName || "",
          orgSlug: json.data?.orgSlug || "",
          orgWebsite: json.data?.orgWebsite || "",
          orgSize: (json.data?.orgSize as OrgSize | "") || "",
          organizationId: json.data?.organizationId || "",
          plan: payg ? "PAY_AS_YOU_GO" : (json.data?.plan as Plan | undefined),
        });
      } catch {
        if (!cancelled) setError("Failed to load onboarding. Please refresh.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const progress = (step / 4) * 100;

  async function submitStep(payload: Record<string, unknown>) {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding/step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step, data: payload }),
      });
      const json = (await res.json()) as {
        error?: string;
        nextStep?: number;
        redirectUrl?: string;
        requiresPayment?: boolean;
        organizationId?: string;
        plan?: Plan;
        data?: OnboardingData;
      };
      if (!res.ok) {
        setError(json.error || "Something went wrong.");
        return;
      }
      if (json.data) setData((prev) => ({ ...prev, ...json.data }));
      if (json.redirectUrl) {
        router.push(json.redirectUrl);
        router.refresh();
        return;
      }
      if (json.requiresPayment && json.organizationId && json.plan) {
        const payRes = await fetch("/api/billing/create-payment-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: json.plan,
            organizationId: json.organizationId,
          }),
        });
        const payJson = (await payRes.json()) as {
          error?: string;
          paymentUrl?: string;
        };
        if (!payRes.ok || !payJson.paymentUrl) {
          setError(payJson.error || "Failed to create payment link.");
          return;
        }
        window.location.href = payJson.paymentUrl;
        return;
      }
      if (json.nextStep) setStep(json.nextStep);
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      await submitStep({ source: data.source || "" });
    } else if (step === 2) {
      await submitStep({
        name: data.name || "",
        role: data.role || "",
        phone: data.phone || "",
      });
    } else if (step === 3) {
      await submitStep({
        orgName: data.orgName || "",
        orgSlug: data.orgSlug || slugify(data.orgName || ""),
        orgWebsite: data.orgWebsite || "",
        orgSize: data.orgSize || "",
      });
    } else if (step === 4) {
      await submitStep({ plan: data.plan || "" });
    }
  };

  if (loading) {
    return (
      <Card className="mx-auto w-full max-w-2xl">
        <CardContent className="py-10 text-center text-muted-foreground">
          Loading onboarding...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Step {step} of 4: {STEPS[step - 1]}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} />
        <CardTitle className="pt-4 text-2xl">Set up your account</CardTitle>
        <CardDescription>
          Complete onboarding to start generating certificates.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          {step === 1 && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="source">How did you hear about Veni?</Label>
              <Select
                value={data.source || ""}
                onValueChange={(value) =>
                  setData((prev) => ({ ...prev, source: value || "" }))
                }
              >
                <SelectTrigger id="source">
                  <SelectValue placeholder="Select a source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Search">Search</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Social">Social</SelectItem>
                  <SelectItem value="Event">Event</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  value={data.name || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="role">Role (optional)</Label>
                <Input
                  id="role"
                  value={data.role || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, role: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={data.phone || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="orgName">Organization name</Label>
                <Input
                  id="orgName"
                  value={data.orgName || ""}
                  onChange={(e) => {
                    const orgName = e.target.value;
                    setData((prev) => ({
                      ...prev,
                      orgName,
                      orgSlug:
                        prev.orgSlug &&
                        prev.orgSlug !== slugify(prev.orgName || "")
                          ? prev.orgSlug
                          : slugify(orgName),
                    }));
                  }}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="orgSlug">Organization slug</Label>
                <Input
                  id="orgSlug"
                  value={data.orgSlug || ""}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      orgSlug: slugify(e.target.value),
                    }))
                  }
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="orgWebsite">Website (optional)</Label>
                <Input
                  id="orgWebsite"
                  type="url"
                  value={data.orgWebsite || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, orgWebsite: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="orgSize">Organization size (optional)</Label>
                <Select
                  value={data.orgSize || ""}
                  onValueChange={(value) =>
                    setData((prev) => ({
                      ...prev,
                      orgSize: (value as OrgSize) || "",
                    }))
                  }
                >
                  <SelectTrigger id="orgSize">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SIZE_1_10">1-10</SelectItem>
                    <SelectItem value="SIZE_11_50">11-50</SelectItem>
                    <SelectItem value="SIZE_51_200">51-200</SelectItem>
                    <SelectItem value="SIZE_200_PLUS">200+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid gap-4">
              {[
                {
                  value: "FREE_PILOT" as const,
                  title: "Free Pilot",
                  desc: `Preview up to ${FREE_PILOT_CERTIFICATE_LIMIT} certificate${FREE_PILOT_CERTIFICATE_LIMIT === 1 ? "" : "s"}. No downloads.`,
                  price: "0 FCFA",
                },
                {
                  value: "PAY_AS_YOU_GO" as const,
                  title: "Pay as you go",
                  desc: `One event: up to ${PAYG_EVENT_CERTIFICATE_LIMIT} certificates with PDF and ZIP download. One payment, no subscription.`,
                  price: `${formatFcfa(getDisplayPriceXaf("PAY_AS_YOU_GO"))} / event`,
                },
                {
                  value: "MONTHLY" as const,
                  title: "Monthly",
                  desc: "Generate and download certificates with a monthly plan.",
                  price: `${formatFcfa(getDisplayPriceXaf("MONTHLY"))} / month`,
                },
                {
                  value: "YEARLY" as const,
                  title: "Yearly",
                  desc: "Generate and download certificates with a yearly plan.",
                  price: `${formatFcfa(getDisplayPriceXaf("YEARLY"))} / year`,
                },
              ].map((plan) => {
                const selected = data.plan === plan.value;
                return (
                  <button
                    key={plan.value}
                    type="button"
                    onClick={() =>
                      setData((prev) => ({ ...prev, plan: plan.value }))
                    }
                    className={`rounded-lg border p-4 text-left transition-colors ${
                      selected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">{plan.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {plan.desc}
                        </p>
                      </div>
                      <p className="font-mono text-sm font-semibold text-primary">
                        {plan.price}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1 || submitting}
            >
              Back
            </Button>
            <Button
              type="submit"
              disabled={submitting || (step === 4 && !data.plan)}
            >
              {submitting
                ? "Please wait..."
                : step === 4
                  ? data.plan === "FREE_PILOT"
                    ? "Activate Free Pilot"
                    : "Continue to payment"
                  : "Continue"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

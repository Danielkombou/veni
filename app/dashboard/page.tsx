"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toast";

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    // Subscription status will be checked on onboarding page redirect
    // This effect runs after the useEffect in onboarding page checks subscription
    console.log("Dashboard page loaded");
  }, []);

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Toaster />
      <h1 className="text-3xl font-bold text-foreground mb-6">
        Welcome to Veni Dashboard
      </h1>

      <div className="space-y-6">
        {/* Plan Status */}
        <div className="p-4 rounded-lg border-border bg-card">
          <h2 className="font-semibold text-foreground mb-2">
            Subscription Plan
          </h2>
          <p className="text-muted-foreground" id="plan-status">
            Loading subscription status...
          </p>
        </div>

        {/* Certificate Generation Card */}
        <div className="p-4 rounded-lg border-border bg-card">
          <h2 className="font-semibold text-foreground mb-2">
            Generate Certificates
          </h2>
          <p className="text-muted-foreground mb-4">
            Create personalized certificate batches from your template and
            recipient list.
          </p>
          <Button
            variant="default"
            onClick={() => router.push("/generate")}
            className="w-full"
          >
            Start Generating
          </Button>
        </div>

        {/* Organization Management */}
        <div className="p-4 rounded-lg border-border bg-card">
          <h2 className="font-semibold text-foreground mb-2">
            Organization Settings
          </h2>
          <p className="text-muted-foreground mb-4">
            Manage your organization, members, and plan details.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              // TODO: Navigate to organization settings
              window.alert("Organization settings coming soon!");
            }}
            className="w-full"
          >
            Manage Organization
          </Button>
        </div>

        {/* Account Actions */}
        <div className="p-4 rounded-lg border-border bg-card">
          <h2 className="font-semibold text-foreground mb-2">Account</h2>
          <p className="text-muted-foreground mb-4">
            View your account details and billing history.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              // TODO: Navigate to account page
              window.alert("Account page coming soon!");
            }}
            className="w-full"
          >
            Account Details
          </Button>
        </div>
      </div>
    </div>
  );
}

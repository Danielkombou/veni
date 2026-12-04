import { Scroll } from "lucide-react";
import Link from "next/link";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background px-4 py-10 sm:px-6 lg:px-12">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <Link
          href="/"
          className="flex items-center gap-3 self-start text-xl font-bold text-foreground"
        >
          <Scroll className="size-6 text-primary" aria-hidden="true" />
          Veni
        </Link>
        {children}
      </div>
    </div>
  );
}

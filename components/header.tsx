"use client";

import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOut, useSession } from "@/lib/auth-client";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#who-its-for", label: "Who It's For" },
] as const;

export function Header() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background px-4 py-4 sm:px-6 sm:py-5 lg:px-12">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="Veni home"
        >
          <Image
            src="/images/veni-logo-green.png"
            alt=""
            width={223}
            height={172}
            priority
            className="block h-7 w-auto dark:hidden"
          />
          <Image
            src="/images/veni-logo-white.png"
            alt=""
            width={116}
            height={85}
            priority
            className="hidden h-7 w-auto dark:block"
          />
          <span className="font-heading text-xl font-bold tracking-tight text-foreground">
            Veni
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 sm:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            {isPending ? (
              <div className="h-10 w-20 animate-pulse bg-muted" />
            ) : session?.user ? (
              <div className="flex items-center gap-3">
                <span className="hidden text-sm text-muted-foreground lg:inline">
                  {session.user.name || session.user.email}
                </span>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign out
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/sign-in" />}
              >
                Login
              </Button>
            )}
            <Button nativeButton={false} render={<Link href="/generate" />}>
              Get Certified Now
            </Button>
          </nav>

          <ThemeToggle />

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </Button>
              }
            />
            <SheetContent side="right" className="w-72 max-w-full">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-left">
                  <Image
                    src="/images/veni-logo-green.png"
                    alt=""
                    width={223}
                    height={172}
                    className="block h-6 w-auto dark:hidden"
                  />
                  <Image
                    src="/images/veni-logo-white.png"
                    alt=""
                    width={116}
                    height={85}
                    className="hidden h-6 w-auto rounded-sm dark:block"
                  />
                  <span>Veni</span>
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile"
                className="flex flex-col gap-2 px-8 pb-8"
              >
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-2 border-t border-border" />
                {isPending ? (
                  <div className="h-10 w-full animate-pulse bg-muted" />
                ) : session?.user ? (
                  <div className="flex flex-col gap-3">
                    <p className="px-3 text-sm text-muted-foreground">
                      {session.user.name || session.user.email}
                    </p>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleSignOut}
                    >
                      Sign out
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full"
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Button>
                )}
                <Button
                  className="w-full"
                  nativeButton={false}
                  render={<Link href="/generate" />}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Get Certified Now
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

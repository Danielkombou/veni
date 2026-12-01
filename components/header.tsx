"use client";

import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
  { href: "/", label: "Product" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#who-its-for", label: "Who It's For" },
  { href: "/#vision", label: "Our Vision" },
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
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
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
            className="hidden h-7 w-auto rounded-sm dark:block"
          />
          <span className="font-heading text-xl font-bold tracking-tight text-foreground">
            Veni
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 md:flex"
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
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2.5 md:flex">
            {isPending ? (
              <div className="h-9 w-20 animate-pulse rounded-lg bg-muted" />
            ) : session?.user ? (
              <div className="flex items-center gap-3">
                <span className="hidden text-sm text-muted-foreground lg:inline">
                  {session.user.name || session.user.email}
                </span>
                <Button
                  variant="outline"
                  className="h-9 rounded-lg px-4 text-sm font-medium tracking-normal normal-case"
                  onClick={handleSignOut}
                >
                  Sign out
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="h-9 rounded-lg px-4 text-sm font-medium tracking-normal normal-case"
                nativeButton={false}
                render={<Link href="/sign-in" />}
              >
                Sign In
              </Button>
            )}
            <Button
              className="h-9 rounded-lg px-4 text-sm font-medium tracking-normal normal-case text-white shadow-xs"
              nativeButton={false}
              render={<Link href="/generate" />}
            >
              Get Certified Now
            </Button>
          </div>

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-lg md:hidden"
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
                className="flex flex-col gap-1.5 px-6 pb-8"
              >
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-3 border-t border-border" />
                {isPending ? (
                  <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
                ) : session?.user ? (
                  <div className="flex flex-col gap-2.5">
                    <p className="px-3 text-sm text-muted-foreground">
                      {session.user.name || session.user.email}
                    </p>
                    <Button
                      variant="outline"
                      className="h-10 w-full rounded-lg text-sm font-medium tracking-normal normal-case"
                      onClick={handleSignOut}
                    >
                      Sign out
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="h-10 w-full rounded-lg text-sm font-medium tracking-normal normal-case"
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Button>
                )}
                <Button
                  className="mt-2 h-10 w-full rounded-lg text-sm font-medium tracking-normal normal-case text-white"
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

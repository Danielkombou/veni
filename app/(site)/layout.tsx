import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (session?.user) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { onboardingCompleted: true },
    });

    if (user && !user.onboardingCompleted) {
      redirect("/onboarding");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer year={new Date().getFullYear()} />
    </div>
  );
}

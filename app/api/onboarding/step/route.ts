import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type OrgSize = "SIZE_1_10" | "SIZE_11_50" | "SIZE_51_200" | "SIZE_200_PLUS";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { step?: number; data?: Record<string, unknown> };
  try {
    body = (await request.json()) as {
      step?: number;
      data?: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const step = body.step;
  const data = body.data || {};
  const userId = session.user.id;

  if (!step || step < 1 || step > 4) {
    return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const currentStep = user.onboardingStep ?? 0;
  if (step > currentStep + 1 && !user.onboardingCompleted) {
    return NextResponse.json(
      { error: "Complete previous steps first" },
      { status: 400 },
    );
  }

  const existingData =
    (user.onboardingData as Record<string, unknown> | null) || {};

  if (step === 1) {
    const source = String(data.source || "").trim();
    if (!source) {
      return NextResponse.json(
        { error: "Source is required" },
        { status: 400 },
      );
    }

    const nextData = { ...existingData, source };
    await prisma.user.update({
      where: { id: userId },
      data: {
        source,
        onboardingStep: Math.max(currentStep, 1),
        onboardingData: nextData,
      },
    });
    return NextResponse.json({ success: true, nextStep: 2, data: nextData });
  }

  if (step === 2) {
    const name = String(data.name || "").trim();
    const role = String(data.role || "").trim();
    const phone = String(data.phone || "").trim();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const nextData = { ...existingData, name, role, phone };
    await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        phone: phone || null,
        onboardingStep: Math.max(currentStep, 2),
        onboardingData: nextData,
      },
    });
    return NextResponse.json({ success: true, nextStep: 3, data: nextData });
  }

  if (step === 3) {
    const orgName = String(data.orgName || "").trim();
    const orgSlugInput = String(data.orgSlug || "").trim();
    const orgWebsite = String(data.orgWebsite || "").trim();
    const orgSize = String(data.orgSize || "").trim() as OrgSize | "";

    if (!orgName) {
      return NextResponse.json(
        { error: "Organization name is required" },
        { status: 400 },
      );
    }

    const baseSlug = slugify(orgSlugInput || orgName);
    if (!baseSlug) {
      return NextResponse.json(
        { error: "Organization slug is required" },
        { status: 400 },
      );
    }

    const allowedSizes: OrgSize[] = [
      "SIZE_1_10",
      "SIZE_11_50",
      "SIZE_51_200",
      "SIZE_200_PLUS",
    ];
    const sizeValue = allowedSizes.includes(orgSize as OrgSize)
      ? (orgSize as OrgSize)
      : null;

    let slug = baseSlug;
    const existingSlug = await prisma.organization.findUnique({
      where: { slug },
    });
    if (existingSlug) {
      slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const previousOrgId =
      typeof existingData.organizationId === "string"
        ? existingData.organizationId
        : null;

    let organizationId = previousOrgId;

    if (previousOrgId) {
      const ownedOrg = await prisma.organization.findFirst({
        where: { id: previousOrgId, ownerId: userId },
      });
      if (ownedOrg) {
        await prisma.organization.update({
          where: { id: previousOrgId },
          data: {
            name: orgName,
            slug,
            website: orgWebsite || null,
            size: sizeValue,
          },
        });
        organizationId = previousOrgId;
      } else {
        organizationId = null;
      }
    }

    if (!organizationId) {
      const org = await prisma.organization.create({
        data: {
          name: orgName,
          slug,
          website: orgWebsite || null,
          size: sizeValue,
          ownerId: userId,
          plan: "FREE_PILOT",
          subscriptionStatus: "TRIALING",
          members: {
            create: {
              userId,
              role: "owner",
            },
          },
        },
      });
      organizationId = org.id;
    }

    const nextData = {
      ...existingData,
      orgName,
      orgSlug: slug,
      orgWebsite,
      orgSize: sizeValue,
      organizationId,
    };

    await prisma.user.update({
      where: { id: userId },
      data: {
        onboardingStep: Math.max(currentStep, 3),
        onboardingData: nextData,
      },
    });

    return NextResponse.json({ success: true, nextStep: 4, data: nextData });
  }

  if (step === 4) {
    const plan = String(data.plan || "")
      .trim()
      .toUpperCase();
    const organizationId =
      typeof existingData.organizationId === "string"
        ? existingData.organizationId
        : null;

    if (!organizationId) {
      return NextResponse.json(
        { error: "Organization must be created first" },
        { status: 400 },
      );
    }

    if (plan === "FREE_PILOT") {
      await prisma.$transaction(async (tx) => {
        await tx.organization.update({
          where: { id: organizationId },
          data: {
            plan: "FREE_PILOT",
            subscriptionStatus: "TRIALING",
          },
        });
        await tx.user.update({
          where: { id: userId },
          data: {
            onboardingStep: 5,
            onboardingCompleted: true,
            onboardingData: {
              ...existingData,
              plan: "FREE_PILOT",
            },
          },
        });
      });

      return NextResponse.json({
        success: true,
        nextStep: 5,
        redirectUrl: "/onboarding/complete?plan=FREE_PILOT",
      });
    }

    // PAY_AS_YOU_GO is a one-off payment, not a subscription: the payment
    // webhook adds an event credit and the organisation keeps its plan until
    // then, so nothing changes on the organisation here.
    if (plan === "MONTHLY" || plan === "YEARLY" || plan === "PAY_AS_YOU_GO") {
      await prisma.user.update({
        where: { id: userId },
        data: {
          onboardingStep: Math.max(currentStep, 4),
          onboardingData: {
            ...existingData,
            plan,
          },
        },
      });

      return NextResponse.json({
        success: true,
        nextStep: 4,
        requiresPayment: true,
        organizationId,
        plan,
      });
    }

    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  return NextResponse.json({ error: "Unhandled step" }, { status: 400 });
}

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      onboardingStep: true,
      onboardingCompleted: true,
      onboardingData: true,
      name: true,
      email: true,
      phone: true,
      source: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    step: user.onboardingStep ?? 0,
    completed: user.onboardingCompleted,
    data: user.onboardingData ?? {},
    profile: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      source: user.source,
    },
  });
}

import { PrismaClient, Plan, SubscriptionStatus } from "@/lib/generated/prisma";
import { getChargePriceXaf } from "@/lib/pricing";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  const monthlyPrice = getChargePriceXaf("MONTHLY");
  const yearlyPrice = getChargePriceXaf("YEARLY");

  console.log(
    `📋 Plan prices: Monthly=${monthlyPrice} FCFA, Yearly=${yearlyPrice} FCFA`,
  );

  console.log("✅ Seed completed");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

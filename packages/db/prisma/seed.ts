// Run: npx prisma db seed
// Called automatically after every `prisma migrate reset`

import { PrismaClient, PlanTier } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
});

async function main() {
  console.log("Seeding database...");

  // Prices are stored in the smallest currency unit:
  // INR: paise (INR 499 = 49900 paise)
  // USD: cents ($5.99 = 599 cents)
  const plans = [
    {
      tier: PlanTier.FREE,
      monthlyScripts: 10,
      monthlyCaptions: 20,
      monthlyHashtags: 50,
      monthlyTokenLimit: 50_000,
      priceInrMonthly: 0,
      priceInrYearly: 0,
      priceUsdMonthly: 0,
      priceUsdYearly: 0,
      features: [
        "10 Reel scripts / month",
        "20 captions / month",
        "50 hashtag sets / month",
        "Hinglish + English",
        "F1, Cricket, Football niches",
        "Generation history (last 7 days)",
      ],
    },
    {
      tier: PlanTier.PRO,
      monthlyScripts: null,
      monthlyCaptions: null,
      monthlyHashtags: null,
      monthlyTokenLimit: null,
      priceInrMonthly: 49_900,
      priceInrYearly: 399_900,
      priceUsdMonthly: 599,
      priceUsdYearly: 4_999,
      features: [
        "Unlimited Reel scripts",
        "Unlimited captions",
        "Unlimited hashtag sets",
        "All 3 languages (Hinglish, English, Hindi)",
        "All sport niches",
        "All tone options",
        "Full generation history",
        "Favorite & rate generations",
        "Priority generation speed",
      ],
    },
    {
      tier: PlanTier.BUSINESS,
      monthlyScripts: null,
      monthlyCaptions: null,
      monthlyHashtags: null,
      monthlyTokenLimit: null,
      priceInrMonthly: 199_900,
      priceInrYearly: 1_599_900,
      priceUsdMonthly: 2_499,
      priceUsdYearly: 19_999,
      features: [
        "Everything in Pro",
        "Workspace & team access",
        "AI media kit generator",
        "Brand deal tracker",
        "API access",
        "White-label ready",
        "Priority support",
        "Usage analytics dashboard",
      ],
    },
  ];

  for (const plan of plans) {
    await prisma.planConfig.upsert({
      where: { tier: plan.tier },
      update: plan,
      create: plan,
    });

    console.log(`${plan.tier} plan seeded`);
  }

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

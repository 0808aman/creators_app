// app/api/webhooks/clerk/route.ts
// Clerk sends webhooks on user lifecycle events.
// This keeps our DB in sync with Clerk as the auth source of truth.
// Secure the endpoint with CLERK_WEBHOOK_SECRET — verify every payload.

import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";

type ClerkUserEvent = {
  type:
    | "user.created"
    | "user.updated"
    | "user.deleted";
  data: {
    id: string;
    email_addresses: Array<{
      email_address: string;
      id: string;
    }>;
    first_name: string | null;
    last_name: string | null;
    image_url: string | null;
    primary_email_address_id: string;
  };
};

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error("CLERK_WEBHOOK_SECRET is not set in environment variables");
  }

  // Verify the webhook signature using svix
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new NextResponse("Missing svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let event: ClerkUserEvent;

  try {
    event = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as ClerkUserEvent;
  } catch {
    return new NextResponse("Invalid webhook signature", { status: 400 });
  }

  const { id, email_addresses, first_name, last_name, image_url, primary_email_address_id } =
    event.data;

  const primaryEmail = email_addresses.find(
    (e) => e.id === primary_email_address_id
  );

  if (!primaryEmail) {
    return new NextResponse("No primary email found", { status: 400 });
  }

  const fullName =
    [first_name, last_name].filter(Boolean).join(" ") || null;

  switch (event.type) {
    case "user.created":
      await prisma.user.create({
        data: {
          clerkId: id,
          email: primaryEmail.email_address,
          name: fullName,
          imageUrl: image_url,
          planTier: "FREE",
          onboarded: false,
        },
      });
      break;

    case "user.updated":
      await prisma.user.update({
        where: { clerkId: id },
        data: {
          email: primaryEmail.email_address,
          name: fullName,
          imageUrl: image_url,
        },
      });
      break;

    case "user.deleted":
      // Cascade deletes generations, usage summaries, api keys via FK
      await prisma.user.delete({
        where: { clerkId: id },
      });
      break;
  }

  return NextResponse.json({ received: true });
}

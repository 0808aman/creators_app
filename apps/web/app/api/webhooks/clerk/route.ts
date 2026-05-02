import prisma from '../../../../lib/prisma';

export async function POST(req: Request) {
  try {
    const evt = await req.json();
    const { type, data } = evt;

    // Expected Clerk payloads contain `id`, `email_addresses`, `first_name`, `last_name`
    if (type === 'user.created' || type === 'user.updated') {
      const clerkId = data.id;
      const email = data.email_addresses?.[0]?.email_address ?? null;
      const name = [data.first_name, data.last_name].filter(Boolean).join(' ') || null;

      await prisma.user.upsert({
        where: { clerkId },
        update: {
          email,
          name,
        },
        create: {
          clerkId,
          email,
          name,
        },
      });
    } else if (type === 'user.deleted') {
      const clerkId = data.id;
      await prisma.user.deleteMany({ where: { clerkId } });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (err) {
    console.error('clerk webhook error', err);
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 500 });
  }
}

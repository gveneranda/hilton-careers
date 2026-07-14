import { NextResponse } from "next/server";
import { z } from "zod";
import { saveNewsletterSubscriber } from "@/lib/newsletter-subscribers";

const schema = z.object({
  email: z.string().trim().email().max(160),
  website: z.string().optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Ingresá un email válido." }, { status: 400 });
  }

  if (parsed.data.website) {
    return NextResponse.json({ success: true, message: "Gracias por suscribirte." });
  }

  try {
    const result = await saveNewsletterSubscriber(parsed.data.email, "landing-footer");
    return NextResponse.json({
      success: true,
      created: result.created,
      message: result.created ? "Te sumamos a la base de novedades." : "Este email ya estaba suscripto."
    });
  } catch (error) {
    console.error("Newsletter subscription error", error);
    return NextResponse.json({ message: "No pudimos guardar el email. Intentá nuevamente." }, { status: 500 });
  }
}

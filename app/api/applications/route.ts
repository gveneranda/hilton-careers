import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { saveApplication } from "@/lib/admin-applications";

const allowedTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);
const allowedExtensions = [".pdf", ".doc", ".docx"];
const maxSize = siteConfig.maxCvSizeMb * 1024 * 1024;
const attempts = new Map<string, { count: number; resetAt: number }>();

const schema = z.object({
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().max(40).optional().default(""),
  city: z.string().max(80).optional().default(""),
  province: z.string().max(80).optional().default(""),
  area: z.string().max(80).optional().default(""),
  position: z.string().max(120).optional().default(""),
  experience: z.string().max(80).optional().default(""),
  message: z.string().max(1600).optional().default(""),
  linkedin: z.string().url().optional().or(z.literal("")),
  portfolio: z.string().url().optional().or(z.literal("")),
  availability: z.string().max(120).optional().or(z.literal("")),
  privacy: z.string().optional().default("")
});

type ApplicationResponse = {
  success: boolean;
  message: string;
  confirmationEmailSent?: boolean;
};

function clean(value: FormDataEntryValue | null) {
  return String(value ?? "").replace(/[<>]/g, "").trim();
}

function rateLimit(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    if (!rateLimit(ip)) {
      return NextResponse.json({ success: false, message: "Demasiados intentos. Probá nuevamente en unos minutos." } satisfies ApplicationResponse, { status: 429 });
    }

    const form = await request.formData();
    if (clean(form.get("company"))) {
      return NextResponse.json({ success: false, message: "No pudimos procesar la postulación." } satisfies ApplicationResponse, { status: 400 });
    }

    const data = schema.safeParse({
      firstName: clean(form.get("firstName")),
      lastName: clean(form.get("lastName")),
      email: clean(form.get("email")),
      phone: clean(form.get("phone")),
      city: clean(form.get("city")),
      province: clean(form.get("province")),
      area: clean(form.get("area")),
      position: clean(form.get("position")),
      experience: clean(form.get("experience")),
      message: clean(form.get("message")),
      linkedin: clean(form.get("linkedin")),
      portfolio: clean(form.get("portfolio")),
      availability: clean(form.get("availability")),
      privacy: clean(form.get("privacy"))
    });

    if (!data.success) {
      return NextResponse.json({ success: false, message: "Revisá los campos obligatorios e intentalo nuevamente." } satisfies ApplicationResponse, { status: 422 });
    }

    const cv = form.get("cv");
    const hasCv = cv instanceof File && cv.size > 0 && Boolean(cv.name);

    if (hasCv) {
      const extensionOk = allowedExtensions.some((ext) => cv.name.toLowerCase().endsWith(ext));
      if (!extensionOk || !allowedTypes.has(cv.type) || cv.size > maxSize) {
      return NextResponse.json({ success: false, message: `El CV debe ser PDF, DOC o DOCX y pesar hasta ${siteConfig.maxCvSizeMb} MB.` } satisfies ApplicationResponse, { status: 422 });
      }
    }

    const payload = data.data;
    const cvBuffer = hasCv ? Buffer.from(await cv.arrayBuffer()) : null;
    await saveApplication(payload, hasCv && cvBuffer ? new File([cvBuffer], cv.name, { type: cv.type }) : undefined);

    const resendKey = process.env.RESEND_API_KEY;
    const to = process.env.APPLICATIONS_EMAIL;
    const from = process.env.FROM_EMAIL;
    let confirmationEmailSent = false;

    if (resendKey && to && from) {
      const resend = new Resend(resendKey);
      const internalEmail = await resend.emails.send({
        from,
        to,
        subject: `Nueva postulación: ${payload.firstName} ${payload.lastName} — ${payload.area}`,
        html: renderInternalEmail(payload),
        attachments: hasCv && cvBuffer ? [{ filename: cv.name, content: cvBuffer }] : undefined
      });

      if (internalEmail.error) {
        console.error("Applications internal email failed", internalEmail.error);
        return NextResponse.json({ success: false, message: "No pudimos procesar la postulación. Intentá nuevamente más tarde." } satisfies ApplicationResponse, { status: 500 });
      }

      const confirmationEmail = await resend.emails.send({
        from,
        to: payload.email,
        subject: "Recibimos tu postulación | Hilton Garden Inn San Lorenzo Chico",
        html: renderCandidateEmail(payload)
      });

      if (confirmationEmail.error) {
        console.error("Applications confirmation email failed", confirmationEmail.error);
      } else {
        confirmationEmailSent = true;
      }
    } else {
      console.info("Applications email delivery skipped: email environment is not fully configured");
    }

    return NextResponse.json({
      success: true,
      message: "Postulación recibida correctamente",
      confirmationEmailSent: resendKey && to && from ? confirmationEmailSent : false
    } satisfies ApplicationResponse);
  } catch {
    return NextResponse.json({ success: false, message: "No pudimos procesar la postulación. Intentalo nuevamente más tarde." } satisfies ApplicationResponse, { status: 500 });
  }
}

function renderInternalEmail(payload: z.infer<typeof schema>) {
  const submittedAt = new Intl.DateTimeFormat("es-AR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Argentina/Salta"
  }).format(new Date());

  return `
    <h1>Nueva postulación</h1>
    <p><strong>Nombre:</strong> ${payload.firstName} ${payload.lastName}</p>
    <p><strong>Email:</strong> ${payload.email}</p>
    <p><strong>Teléfono:</strong> ${payload.phone}</p>
    <p><strong>Ciudad:</strong> ${payload.city}, ${payload.province}</p>
    <p><strong>Área:</strong> ${payload.area}</p>
    <p><strong>Puesto:</strong> ${payload.position}</p>
    <p><strong>Experiencia:</strong> ${payload.experience}</p>
    <p><strong>Disponibilidad:</strong> ${payload.availability || "No indicada"}</p>
    <p><strong>LinkedIn:</strong> ${payload.linkedin || "No indicado"}</p>
    <p><strong>Portfolio:</strong> ${payload.portfolio || "No indicado"}</p>
    <p><strong>Fecha y hora:</strong> ${submittedAt}</p>
    <h2>Mensaje</h2>
    <p>${payload.message}</p>
  `;
}

function renderCandidateEmail(payload: z.infer<typeof schema>) {
  return `
    <p>Hola ${payload.firstName}:</p>
    <p>Recibimos correctamente tu postulación para el área ${payload.area}.</p>
    <p>Gracias por tu interés en formar parte de Hilton Garden Inn San Lorenzo Chico.</p>
    <p>Nuestro equipo revisará tu perfil y se pondrá en contacto en caso de que exista una oportunidad acorde a tu experiencia.</p>
    <p>Este es un mensaje automático. No es necesario responderlo.</p>
    <p>Hilton Garden Inn San Lorenzo Chico</p>
  `;
}

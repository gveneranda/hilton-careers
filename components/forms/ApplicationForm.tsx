"use client";

import { UploadCloud, X } from "lucide-react";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ApplicationFormStatus } from "@/components/forms/ApplicationFormStatus";
import { ApplicationSuccessModal } from "@/components/forms/ApplicationSuccessModal";

const experienceLevels = [
  "Sin experiencia",
  "Menos de 1 año",
  "Entre 1 y 3 años",
  "Entre 3 y 5 años",
  "Mas de 5 años"
];

type FormState = "idle" | "loading" | "success" | "error";

export function ApplicationForm() {
  const sectionRef = useRef<HTMLElement>(null);
  const [fileName, setFileName] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDescription, setModalDescription] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [isCentered, setIsCentered] = useState(false);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let animationFrame = 0;
    const updateState = () => {
      const rect = section.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = rect.top + rect.height / 2;
      const activationRange = Math.min(window.innerHeight * 0.24, rect.height * 0.5);
      setIsCentered(Math.abs(sectionCenter - viewportCenter) < activationRange);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(updateState);
    };

    updateState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "loading") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setState("loading");
    setMessage("");

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        body: formData
      });
      const data = (await response.json()) as { success?: boolean; message?: string; confirmationEmailSent?: boolean };

      if (!response.ok || !data.success) {
        setState("error");
        setMessage(data.message ?? "No pudimos enviar la postulación. Revisá los datos e intentalo nuevamente.");
        return;
      }

      const successDescription = data.confirmationEmailSent === false
        ? "Nuestro equipo revisará tu postulación y te responderemos a la brevedad."
        : "Gracias por tu interés en formar parte de Hilton Garden Inn San Lorenzo Chico. Tu postulación fue enviada correctamente y te enviamos un correo de confirmación.";

      setState("success");
      setMessage(data.message ?? "Postulación recibida correctamente");
      setModalDescription(successDescription);
      setModalOpen(true);
      form.reset();
      setFileName("");
    } catch {
      setState("error");
      setMessage("No pudimos enviar la postulación. Intentá nuevamente más tarde.");
    }
  }

  return (
    <section
      ref={sectionRef}
      id="trabaja"
      className={`section transition-colors duration-700 ease-out ${isCentered ? "bg-[#2f2f2f]" : "bg-white"}`}
    >
      <div id="postulacion" className="container scroll-mt-28">
        <div className="overflow-hidden rounded-[48px] bg-black text-white shadow-[var(--shadow-card)]">
          <div
            className="relative bg-[var(--color-primary)] bg-cover bg-center"
            style={{ backgroundImage: "url('/images/work-with-us-bg.jpg')" }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.58)_36%,rgba(0,0,0,0.12)_100%)]" />
            <div className="relative z-10 flex min-h-[500px] items-end p-6 md:p-12">
            <div className="max-w-xl">
              <p className="mb-4 text-sm font-medium uppercase text-white/68">
                Envianos tu CV
              </p>
              <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
                Construyamos juntos la experiencia Hilton Garden Inn
              </h2>
              <button
                type="button"
                className="focus-ring editorial-button button-light-solid mt-8 px-7 py-4 font-medium"
                onClick={() => setFormOpen(true)}
                aria-expanded={formOpen}
                aria-controls="cv-form-mobile cv-form-popup"
              >
                Cargar tu CV
              </button>
            </div>
            </div>
          </div>

        {formOpen ? (
          <ApplicationFields
            id="cv-form-mobile"
            className="grid gap-5 border-t border-white/14 bg-black p-5 text-white md:hidden"
            fileName={fileName}
            message={message}
            state={state}
            onFileChange={setFileName}
            onSubmit={onSubmit}
          />
        ) : null}
        </div>
      </div>

      {formOpen ? (
        <div className="fixed inset-0 z-[80] hidden items-center justify-center bg-black/64 px-6 py-10 md:flex" role="dialog" aria-modal="true" aria-labelledby="cv-popup-title">
          <button className="absolute inset-0 cursor-default" type="button" aria-label="Cerrar formulario" onClick={closeForm} />
          <div className="relative max-h-[86vh] w-[min(1040px,100%)] overflow-hidden rounded-[40px] bg-black text-white shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
            <div className="flex items-center justify-between border-b border-white/12 px-7 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-white/58">Envianos tu CV</p>
                <h3 id="cv-popup-title" className="mt-1 text-xl font-semibold">Cargar postulación</h3>
              </div>
              <button
                type="button"
                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-black"
                onClick={closeForm}
                aria-label="Cerrar formulario"
              >
                <X size={20} />
              </button>
            </div>
            <div className="max-h-[calc(86vh-92px)] overflow-y-auto">
              <ApplicationFields
                id="cv-form-popup"
                className="grid gap-3 bg-black p-6 text-white"
                compact
                fileName={fileName}
                message={message}
                state={state}
                onFileChange={setFileName}
                onSubmit={onSubmit}
              />
            </div>
          </div>
        </div>
      ) : null}

      <ApplicationSuccessModal
        open={modalOpen}
        title="Recibimos tu CV"
        description={modalDescription}
        onClose={closeModal}
      />
    </section>
  );
}

function ApplicationFields({
  id,
  className,
  compact = false,
  fileName,
  message,
  state,
  onFileChange,
  onSubmit
}: {
  id: string;
  className: string;
  compact?: boolean;
  fileName: string;
  message: string;
  state: FormState;
  onFileChange: (fileName: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const selectHeight = compact ? "h-10 min-h-10" : "h-[52px] min-h-[52px]";
  const fieldPadding = compact ? "px-4" : "px-5";
  const messageRows = compact ? 3 : 4;
  const uploadHeight = compact ? "min-h-[92px]" : "min-h-28";
  const uploadPadding = compact ? "p-4" : "p-5";

  return (
    <form id={id} onSubmit={onSubmit} className={className}>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Nombre *" name="firstName" required compact={compact} />
        <Field label="Apellido *" name="lastName" required compact={compact} />
        <Field label="Correo electronico *" name="email" type="email" required compact={compact} />
        <Field label="Telefono" name="phone" compact={compact} />
        <Field label="Ciudad" name="city" compact={compact} />
        <Field label="Provincia" name="province" compact={compact} />
        <label className="grid gap-2 text-sm font-medium text-white">
          <span className="sr-only">Area de interes</span>
          <select name="area" className={`focus-ring ${selectHeight} rounded-[40px] border-0 bg-[#212121] ${fieldPadding} text-white outline-none`}>
            <option value="">Área de interés</option>
            {siteConfig.jobAreas.map((area) => <option key={area}>{area}</option>)}
          </select>
        </label>
        <Field label="Puesto de interes" name="position" compact={compact} />
        <label className="grid gap-2 text-sm font-medium text-white">
          <span className="sr-only">Nivel de experiencia</span>
          <select name="experience" className={`focus-ring ${selectHeight} rounded-[40px] border-0 bg-[#212121] ${fieldPadding} text-white outline-none`}>
            <option value="">Nivel de experiencia</option>
            {experienceLevels.map((level) => <option key={level}>{level}</option>)}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-white">
          <span className="sr-only">Disponibilidad horaria</span>
          <select name="availability" className={`focus-ring ${selectHeight} rounded-[40px] border-0 bg-[#212121] ${fieldPadding} text-white outline-none`}>
            <option value="">Disponibilidad horaria</option>
            <option>Fulltime</option>
            <option>Partime</option>
            <option>Otro</option>
          </select>
        </label>
        <Field label="Perfil de LinkedIn" name="linkedin" type="url" compact={compact} />
        <Field label="Portfolio o sitio web" name="portfolio" type="url" compact={compact} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-white">
          <span className="sr-only">Mensaje o presentacion personal</span>
          <textarea name="message" rows={messageRows} placeholder="Mensaje o presentación personal" className="focus-ring resize-y rounded-[28px] border-0 bg-[#212121] px-5 py-4 text-white outline-none placeholder:text-white/70" />
        </label>

        <label className={`focus-ring grid ${uploadHeight} cursor-pointer content-center gap-1 rounded-[28px] border-0 bg-[#212121] ${uploadPadding} text-sm font-medium text-white`}>
          <span className="flex items-center gap-3"><UploadCloud /> Archivo de CV</span>
          <span className="text-sm font-medium text-white/70">{fileName || `PDF, DOC o DOCX · Maximo ${siteConfig.maxCvSizeMb} MB`}</span>
          <input
            type="file"
            name="cv"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(event) => onFileChange(event.target.files?.[0]?.name ?? "")}
          />
        </label>
      </div>

      <label className="flex gap-3 text-xs leading-5 text-white/70">
        <input type="checkbox" name="privacy" className="mt-1 h-4 w-4 accent-white" />
        <span>
          Acepto que mis datos sean utilizados exclusivamente para procesos de seleccion laboral.{" "}
          <Link className="font-bold text-white underline" href="/politica-de-privacidad">Ver politica de privacidad</Link>.
        </span>
      </label>

      <button disabled={state === "loading"} className={`focus-ring editorial-button button-light-solid px-7 ${compact ? "py-2" : "py-3"} font-medium disabled:cursor-wait disabled:opacity-70`}>
        {state === "loading" ? "Enviando postulación..." : "Enviar postulación"}
      </button>

      <ApplicationFormStatus state={state} message={message} />
    </form>
  );
}

function Field({ label, name, type = "text", required = false, compact = false }: { label: string; name: string; type?: string; required?: boolean; compact?: boolean }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-white">
      <span className="sr-only">{label}</span>
      <input required={required} name={name} type={type} placeholder={label} className={`focus-ring ${compact ? "h-10 px-4" : "h-[52px] px-5"} rounded-[40px] border-0 bg-[#212121] text-white outline-none placeholder:text-white/70`} />
    </label>
  );
}

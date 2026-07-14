"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setMessage("");

    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    const data = await response.json().catch(() => null) as { message?: string } | null;

    if (!response.ok) {
      setStatus("error");
      setMessage(data?.message || "No pudimos guardar el email.");
      return;
    }

    setStatus("success");
    setMessage(data?.message || "Te sumamos a la base de novedades.");
    setEmail("");
  }

  return (
    <section className="bg-[#ededed] py-16 text-[var(--color-primary)]">
      <div className="container">
        <div className="grid gap-8 border-t border-black/20 pt-10 md:grid-cols-[0.9fr_1.1fr] md:items-end">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
              Newsletter
            </p>
            <h2 className="text-4xl font-semibold tracking-normal md:text-5xl">
              Quiero recibir novedades
            </h2>
          </div>

          <form onSubmit={onSubmit} className="grid gap-3">
            <input name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="flex flex-col gap-3 rounded-[40px] bg-white p-2 shadow-[var(--shadow-card)] md:flex-row md:items-center">
              <label className="sr-only" htmlFor="newsletter-email">Email</label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Tu email"
                className="focus-ring h-14 min-w-0 flex-1 rounded-full border-0 bg-transparent px-5 outline-none placeholder:text-[var(--color-text-muted)]"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="focus-ring editorial-button button-dark shrink-0 gap-2 px-6 py-3 font-medium disabled:cursor-wait disabled:opacity-70"
              >
                {status === "loading" ? "Guardando..." : "Suscribirme"} <Send size={17} />
              </button>
            </div>
            {message ? (
              <p className={`px-2 text-sm font-medium ${status === "error" ? "text-red-700" : "text-[var(--color-text-muted)]"}`}>
                {message}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}

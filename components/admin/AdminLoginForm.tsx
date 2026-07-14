"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const body = await response.json().catch(() => null) as { message?: string } | null;
    setLoading(false);

    if (!response.ok) {
      setError(body?.message || "No se pudo iniciar sesión.");
      return;
    }

    router.push("/admin/noticias");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="editorial-card mx-auto max-w-md p-6 md:p-9">
      <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
        <LockKeyhole size={20} />
      </div>
      <h1 className="text-3xl font-semibold text-[var(--color-primary)]">Ingresar al panel</h1>
      <p className="mt-3 leading-7 text-[var(--color-text-muted)]">
        Acceso privado para administrar las noticias del sitio.
      </p>

      <label className="mt-8 block text-sm font-semibold text-[var(--color-primary)]">
        Usuario
        <input
          className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          required
        />
      </label>

      <label className="mt-5 block text-sm font-semibold text-[var(--color-primary)]">
        Contraseña
        <input
          className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
      </label>

      {error ? (
        <p className="mt-5 rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="focus-ring editorial-button button-dark mt-7 w-full px-6 py-3 font-medium disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}

"use client";

type Props = {
  state: "idle" | "loading" | "success" | "error";
  message: string;
};

export function ApplicationFormStatus({ state, message }: Props) {
  return (
    <div
      aria-live="polite"
      className={`min-h-6 text-sm font-bold ${state === "error" ? "text-red-300" : "text-white"}`}
    >
      {message}
    </div>
  );
}

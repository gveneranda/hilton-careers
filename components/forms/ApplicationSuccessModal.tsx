"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
};

export function ApplicationSuccessModal({ open, title, description, onClose }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => buttonRef.current?.focus(), 0);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const dialog = buttonRef.current?.closest("[role='dialog']");
      const focusable = Array.from(
        dialog?.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])") ?? []
      ).filter((element) => !element.hasAttribute("disabled"));

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/35 p-4 backdrop-blur-[2px] motion-safe:animate-[fadeIn_180ms_ease-out]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-success-title"
        aria-describedby="application-success-description"
        className="editorial-card w-full max-w-lg p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,.14)] motion-safe:animate-[modalPop_220ms_ease-out] md:p-10"
      >
        <div className="relative mx-auto mb-6 h-12 w-[140px]">
          <Image src="/images/logo-hgi.png" alt="Hilton Garden Inn" fill sizes="140px" className="object-contain" />
        </div>
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#17A35B] text-white shadow-[0_12px_30px_rgba(23,163,91,.22)] motion-safe:animate-[checkPop_420ms_ease-out]">
          <Check size={40} strokeWidth={2.6} />
        </div>
        <h2 id="application-success-title" className="mt-7 text-3xl font-semibold text-[var(--color-primary)]">
          {title}
        </h2>
        <p id="application-success-description" className="mt-4 leading-8 text-[var(--color-text-muted)]">
          {description}
        </p>
        <button
          ref={buttonRef}
          type="button"
          className="focus-ring editorial-button button-dark mt-8 w-full px-7 py-4 font-medium sm:w-auto"
          onClick={onClose}
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
